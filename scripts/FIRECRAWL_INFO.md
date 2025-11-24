# Firecrawl: Understanding the API

This document provides a summary of Firecrawl's capabilities based on the official documentation, tailored for this project.

## What is Firecrawl?

Firecrawl is an API service that takes URLs, crawls/scrapes them, and converts the content into clean, LLM-ready formats (markdown, JSON, HTML, etc.). It handles the complex parts of web scraping:

- **Anti-bot mechanisms**: Bypasses protection that would block normal scrapers
- **Dynamic content**: Renders JavaScript to get complete page content
- **Proxies**: Handles rotation automatically
- **Rate limiting**: Built-in throttling and retries
- **Clean output**: Extracts main content and formats it properly

## Key Features Used in This Project

### 1. Scrape (Primary Method)

The `scrape()` method is used to extract content from single URLs. This is what we use for buscacursos.uc.cl.

**Python Example:**
```python
from firecrawl import Firecrawl

firecrawl = Firecrawl(api_key="fc-YOUR-API-KEY")

# Scrape a single page
result = firecrawl.scrape(
    url="https://buscacursos.uc.cl/?cxml_sigla=IIC",
    formats=["markdown", "html"],  # Get both formats
    only_main_content=False,       # Get full page content
    timeout=120000                 # 120 second timeout
)

# Access results
markdown = result['markdown']
html = result['html']
metadata = result['metadata']
```

**Output Format:**
```json
{
  "success": true,
  "data": {
    "markdown": "Clean markdown content...",
    "html": "Full HTML content...",
    "metadata": {
      "title": "Page title",
      "description": "Page description",
      "language": "es",
      "sourceURL": "https://...",
      "statusCode": 200
    }
  }
}
```

### 2. Output Formats

Firecrawl can return content in multiple formats:

- **markdown**: Clean, formatted text (best for LLMs)
- **html**: Full HTML content (best for parsing structured data)
- **rawHtml**: Unprocessed HTML
- **screenshot**: Page screenshot
- **links**: All links on the page
- **json**: Structured data extraction (with schema or prompt)

**For this project**, we use both `markdown` and `html` to:
- Parse course data from HTML tables (more structured)
- Keep markdown as a backup/reference

### 3. JSON Mode (Structured Data Extraction)

Firecrawl can extract structured data using AI. Two approaches:

#### With Schema (Pydantic)
```python
from pydantic import BaseModel

class CourseInfo(BaseModel):
    name: str
    professor: str
    credits: int
    vacancies: int

result = firecrawl.scrape(
    'https://buscacursos.uc.cl/...',
    formats=[{
        "type": "json",
        "schema": CourseInfo.model_json_schema()
    }]
)
```

#### Without Schema (Prompt-based)
```python
result = firecrawl.scrape(
    'https://buscacursos.uc.cl/...',
    formats=[{
        "type": "json",
        "prompt": "Extract course name, professor, credits and vacancy information"
    }]
)
```

**Note**: For this project, we use regex parsing on HTML instead of JSON mode because:
- The table structure is consistent
- Regex is faster and more reliable for this specific case
- We need all courses, not just a sample

### 4. Actions (Page Interaction)

Firecrawl can interact with pages before scraping:

```python
result = firecrawl.scrape(
    url="https://example.com/search",
    formats=["markdown"],
    actions=[
        {"type": "click", "selector": "#search-button"},
        {"type": "wait", "milliseconds": 2000},
        {"type": "write", "text": "search query"},
        {"type": "press", "key": "Enter"},
        {"type": "wait", "milliseconds": 3000},
        {"type": "screenshot", "fullPage": True}
    ]
)
```

**Action types:**
- `click`: Click an element
- `write`: Type text
- `press`: Press a key
- `wait`: Wait for milliseconds
- `scroll`: Scroll up/down
- `screenshot`: Take screenshot
- `executeJavascript`: Run custom JS

**For this project**, we don't need actions because buscacursos.uc.cl:
- Loads content server-side (not JavaScript-heavy)
- Doesn't require interaction (direct URL access)

### 5. Other Methods (Not Used Here)

#### Crawl
Crawls entire websites recursively:
```python
result = firecrawl.crawl(
    url="https://docs.example.com",
    limit=100,
    max_depth=3
)
```

**Why not used**: We only need single pages (one per sigla).

#### Map
Discovers all URLs on a site:
```python
result = firecrawl.map(url="https://example.com")
```

**Why not used**: We know the exact URLs to scrape.

#### Search
Search the web and scrape results:
```python
results = firecrawl.search(
    query="firecrawl",
    limit=10,
    sources=["web", "news"]
)
```

**Why not used**: We're scraping a specific known website.

## API Authentication

Firecrawl uses API keys for authentication:

1. Get API key from: https://firecrawl.dev/
2. Set in environment: `FIRECRAWL_API_KEY=fc-your-key`
3. Use in code: `Firecrawl(api_key="fc-your-key")`

## Rate Limiting

Firecrawl Cloud has rate limits:
- Free tier: Limited requests per month
- Paid tiers: Higher limits

**Best practices:**
- Add delays between requests (we use 2 seconds)
- Use `maxAge` parameter for caching
- Handle rate limit errors gracefully

## Error Handling

Common errors and solutions:

```python
try:
    result = firecrawl.scrape(url)
except Exception as e:
    if "rate limit" in str(e).lower():
        # Wait and retry
        time.sleep(60)
    elif "timeout" in str(e).lower():
        # Increase timeout parameter
        pass
    else:
        # Log and continue
        print(f"Error: {e}")
```

## Cloud vs Open Source

- **Cloud** (what we use): Hosted service, no infrastructure needed
- **Open Source**: Self-hosted, requires setup but free

**For this project**, Cloud is recommended because:
- No infrastructure setup needed
- Handles scale automatically
- More reliable anti-bot mechanisms
- Professional support

## Performance Tips

1. **Use caching** with `maxAge`:
   ```python
   result = firecrawl.scrape(url, maxAge=172800000)  # Cache for 2 days
   ```

2. **Batch requests** when possible
3. **Add delays** to avoid rate limits (we use 2 seconds)
4. **Limit formats** to only what you need
5. **Use `only_main_content=True`** when you don't need full page

## Firecrawl Advantages for This Project

1. **Handles JavaScript**: Even though buscacursos.uc.cl is mostly server-side, Firecrawl ensures all content loads
2. **Anti-bot protection**: UC likely has some protection; Firecrawl handles it
3. **Clean output**: Returns well-formatted HTML and markdown
4. **Reliability**: Built-in retries and error handling
5. **Rate limiting**: Automatic throttling
6. **Proxies**: Handles IP rotation if needed

## Alternative Approaches (Why Not Used)

### BeautifulSoup + Requests
```python
# Traditional approach (not used)
import requests
from bs4 import BeautifulSoup

response = requests.get(url)
soup = BeautifulSoup(response.text, 'html.parser')
```

**Problems:**
- May be blocked by anti-bot protection
- Doesn't handle JavaScript rendering
- No proxy rotation
- Manual retry logic needed
- May miss dynamic content

### Selenium
```python
# Browser automation (not used)
from selenium import webdriver

driver = webdriver.Chrome()
driver.get(url)
html = driver.page_source
```

**Problems:**
- Requires ChromeDriver installation
- Slow (full browser overhead)
- Resource intensive
- Harder to scale
- More complex error handling

### Scrapy
```python
# Scrapy framework (not used)
class BuscaCursosSpider(scrapy.Spider):
    # Complex setup required
```

**Problems:**
- Steep learning curve
- Overkill for this use case
- Still needs anti-bot handling
- More code to maintain

## Conclusion

Firecrawl is the ideal choice for this project because:

1. **Simple API**: Clean Python SDK, minimal code
2. **Reliable**: Handles edge cases automatically
3. **Scalable**: Works for 1 or 1000 pages
4. **Maintainable**: Less code to maintain vs alternatives
5. **Professional**: Production-ready without setup

For scraping UC's course system, Firecrawl provides the perfect balance of simplicity, reliability, and power.

## Resources

- **Documentation**: https://docs.firecrawl.dev/
- **API Reference**: https://docs.firecrawl.dev/api-reference/v2-introduction
- **Python SDK**: https://docs.firecrawl.dev/sdks/python
- **Playground**: https://firecrawl.dev/playground
- **Pricing**: https://firecrawl.dev/pricing

## Support

- **Discord**: https://discord.gg/gSmWdAkdwd
- **GitHub**: https://github.com/mendableai/firecrawl
- **Email**: support@firecrawl.dev
