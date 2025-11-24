# BuscaCursos UC Scraper - Project Summary

## Overview

This project provides a complete solution for scraping engineering course data from UC's BuscaCursos system (https://buscacursos.uc.cl/) using the Firecrawl API. The scraper extracts comprehensive course information for all 19 engineering course prefixes (siglas).

## What Was Built

### 1. Core Scraper (`scrape_courses.py`)
A production-ready Python script that:
- Scrapes courses for 19 engineering siglas: IIC, ICS, IDI, IAC, IBM, ICC, ICE, ICH, ICM, ICT, IDT, IEE, IEG, IEN, IIQ, IMI, IMM, IMT, IND
- Extracts detailed course information including:
  - Course identifiers (NRC, sigla, section)
  - Academic details (name, professor, credits)
  - Vacancy information (total, available, reserved)
  - Schedule details (time, type, location)
  - Metadata (campus, format, language, requirements)
- Saves results in structured JSON format
- Includes rate limiting and error handling
- Provides detailed progress reporting

### 2. Environment Setup
- **Virtual Environment**: Pre-configured `venv/` with all dependencies
- **Requirements**: `requirements.txt` with exact package versions
- **Setup Script**: `setup.sh` for easy one-command setup
- **Git Ignore**: Proper `.gitignore` to avoid committing large files

### 3. Testing & Examples
- **Test Script** (`test_scraper.py`): Quick validation with single sigla
- **Example Usage** (`example_usage.py`): 5 different usage patterns
- **Documentation**: Comprehensive guides for all use cases

### 4. Documentation
- **README.md**: Complete documentation with examples
- **QUICK_START.md**: Get started in 3 steps
- **FIRECRAWL_INFO.md**: Deep dive into Firecrawl capabilities
- **PROJECT_SUMMARY.md**: This file

## Technology Stack

### Core Technologies
- **Python 3.11**: Programming language
- **Firecrawl API**: Web scraping service
- **Firecrawl-py SDK**: Python client for Firecrawl
- **Python-dotenv**: Environment variable management

### Key Dependencies
```
firecrawl-py>=0.0.16    # Web scraping API client
python-dotenv>=1.0.0    # .env file support
pandas>=2.0.0           # Data analysis (optional)
```

## Architecture

### Data Flow
```
1. User runs script
   ↓
2. Script builds URLs for each sigla
   ↓
3. Firecrawl API fetches and renders pages
   ↓
4. Script parses HTML/Markdown
   ↓
5. Structured data extracted
   ↓
6. JSON files saved to data/
```

### File Structure
```
scripts/
├── scrape_courses.py      # Main scraper
├── test_scraper.py        # Testing script
├── example_usage.py       # Usage examples
├── requirements.txt       # Dependencies
├── setup.sh              # Setup automation
├── .gitignore            # Git exclusions
├── README.md             # Main documentation
├── QUICK_START.md        # Quick guide
├── FIRECRAWL_INFO.md     # Firecrawl details
├── PROJECT_SUMMARY.md    # This file
├── venv/                 # Virtual environment
└── data/                 # Output directory (created on first run)
    ├── courses_2025_2_TIMESTAMP.json
    └── courses_2025_2_latest.json
```

## Key Features

### 1. Comprehensive Data Extraction
Extracts all relevant course information:
- ✅ Course identifiers (NRC, sigla, section)
- ✅ Course name and professor
- ✅ Campus location
- ✅ Credits and vacancy information
- ✅ Complete schedule with room locations
- ✅ Course format (Presencial, Híbrido, etc.)
- ✅ Language and special requirements
- ✅ Withdrawal permissions

### 2. Robust Error Handling
- Rate limiting with configurable delays
- Automatic retry logic via Firecrawl
- Graceful error recovery
- Detailed error reporting
- Failed sigla tracking

### 3. Flexible Usage
```bash
# Scrape all engineering courses
python scrape_courses.py

# Scrape specific siglas
python scrape_courses.py --siglas IIC ICS

# Different semester
python scrape_courses.py --semester 2025-1

# Adjust rate limiting
python scrape_courses.py --delay 5.0
```

### 4. Clean Output Format
```json
{
  "metadata": {
    "semester": "2025-2",
    "scraped_at": "2025-11-21T...",
    "total_siglas": 19,
    "summary": {
      "successful_siglas": 19,
      "total_courses_scraped": 450
    }
  },
  "data": {
    "IIC": {
      "courses": [...]
    }
  }
}
```

## Why Firecrawl?

Firecrawl was chosen over alternatives (BeautifulSoup, Selenium, Scrapy) because:

1. **Anti-bot Protection**: Handles UC's anti-scraping measures
2. **JavaScript Rendering**: Ensures all content loads properly
3. **Clean API**: Simple, maintainable code
4. **Built-in Features**: Retries, rate limiting, proxy rotation
5. **Reliability**: Production-ready without complex setup
6. **LLM-Ready Output**: Returns clean markdown and HTML

## Usage Patterns

### Pattern 1: One-time Scrape
```bash
# Scrape all courses once
python scrape_courses.py
```

### Pattern 2: Scheduled Scraping
```bash
# Add to crontab for daily scraping
0 2 * * * cd /path/to/scripts && ./venv/bin/python scrape_courses.py
```

### Pattern 3: Integration with Application
```python
from scrape_courses import BuscaCursosScraper

# In your app
scraper = BuscaCursosScraper()
results = scraper.scrape_all()

# Use results
courses = results['data']['IIC']['courses']
```

### Pattern 4: Data Analysis
```python
import json
import pandas as pd

with open('data/courses_2025_2_latest.json') as f:
    data = json.load(f)

# Convert to DataFrame for analysis
all_courses = []
for sigla_data in data['data'].values():
    all_courses.extend(sigla_data['courses'])

df = pd.DataFrame(all_courses)
print(df.describe())
```

## Configuration

### Required
- `FIRECRAWL_API_KEY`: Your Firecrawl API key (in `.env`)

### Optional
- `SEMESTER`: Default semester to scrape (default: 2025-2)
- Command-line arguments for runtime customization

## Performance

### Expected Times
- Single sigla: ~5-10 seconds
- All 19 siglas: ~3-5 minutes (with 2s delay)

### Rate Limiting
- Default delay: 2 seconds between requests
- Adjustable via `--delay` parameter
- Respects Firecrawl API limits

### Output Size
- Typical JSON file: 500KB - 2MB
- Depends on number of courses found

## Future Enhancements

Potential improvements:
1. **Database Integration**: Store results in PostgreSQL/MongoDB
2. **Change Detection**: Track course changes over time
3. **Email Notifications**: Alert on new vacancies
4. **Web Dashboard**: Visualize course data
5. **Additional Filters**: Search by professor, time, campus
6. **Export Formats**: CSV, Excel, Google Sheets
7. **Parallel Scraping**: Faster execution with async
8. **Historical Data**: Track trends over semesters

## Troubleshooting

### Common Issues

#### API Key Not Found
```bash
# Solution: Add to .env
echo "FIRECRAWL_API_KEY=fc-your-key" >> ../.env
```

#### Rate Limiting
```bash
# Solution: Increase delay
python scrape_courses.py --delay 5.0
```

#### Module Not Found
```bash
# Solution: Activate venv and install
source venv/bin/activate
pip install -r requirements.txt
```

## Testing

### Manual Testing
```bash
# Test with single sigla
python test_scraper.py

# Test with examples
python example_usage.py
```

### Validation
The scraper validates:
- ✅ JSON structure integrity
- ✅ Required fields present
- ✅ Data types correct
- ✅ Schedule parsing accuracy

## Maintenance

### Regular Tasks
1. Update dependencies: `pip install -U -r requirements.txt`
2. Check Firecrawl updates: https://docs.firecrawl.dev/
3. Verify UC website structure hasn't changed
4. Monitor API usage and costs

### When to Update
- New semester: Update `SEMESTER` env var
- UC website changes: Update parsing regex
- New siglas added: Add to `ENGINEERING_SIGLAS` list
- Firecrawl API changes: Update SDK version

## Cost Considerations

### Firecrawl Pricing
- Free tier: Limited requests/month
- Paid tiers: $20+/month for higher limits
- See: https://firecrawl.dev/pricing

### Cost Optimization
1. Use `maxAge` for caching (not needed for this use case)
2. Scrape only when needed (not continuously)
3. Use appropriate delays to avoid waste
4. Monitor usage dashboard

## Security

### API Key Protection
- ✅ API key in `.env` (not committed)
- ✅ `.gitignore` prevents accidental commits
- ✅ No hardcoded credentials

### Data Privacy
- Scrapes public course information only
- No personal student data collected
- Respects UC's robots.txt and terms of service

## Compliance

### Ethical Scraping
- ✅ Rate limiting (2s delay default)
- ✅ Respectful of server resources
- ✅ Only public information
- ✅ No authentication bypassing
- ✅ Educational/research purpose

### Terms of Service
Users should:
- Verify compliance with UC's terms of use
- Use data responsibly
- Not overload UC's servers
- Respect intellectual property

## Success Metrics

### Completeness
- ✅ All 19 engineering siglas supported
- ✅ All course fields extracted
- ✅ Schedule parsing working

### Reliability
- ✅ Error handling implemented
- ✅ Retry logic via Firecrawl
- ✅ Validation and logging

### Usability
- ✅ One-command setup
- ✅ Clear documentation
- ✅ Multiple usage examples
- ✅ Clean output format

## Acknowledgments

### Technologies Used
- **Firecrawl**: Web scraping API
- **Python**: Programming language
- **UC BuscaCursos**: Course data source

### Resources
- Firecrawl Documentation: https://docs.firecrawl.dev/
- Python Documentation: https://docs.python.org/
- UC BuscaCursos: https://buscacursos.uc.cl/

## Getting Help

### Documentation
1. Start with `QUICK_START.md`
2. Read `README.md` for details
3. Check `FIRECRAWL_INFO.md` for API info
4. Review `example_usage.py` for patterns

### Support Channels
- Firecrawl: https://discord.gg/gSmWdAkdwd
- Python: https://python.org/community/
- Stack Overflow: Tag with `python`, `web-scraping`

## License

This tool is for educational and research purposes. Users are responsible for:
- Obtaining necessary permissions
- Complying with UC's terms of service
- Using data ethically and legally
- Respecting rate limits and server capacity

## Conclusion

This project provides a complete, production-ready solution for scraping UC engineering courses. It combines:
- **Powerful scraping** via Firecrawl
- **Clean architecture** with proper error handling
- **Comprehensive documentation** for all skill levels
- **Flexible usage** for various scenarios

The scraper is ready to use and can be easily adapted for:
- Different semesters
- Different schools/faculties
- Additional data fields
- Integration with other systems

**Status**: ✅ Fully functional and ready for production use

**Last Updated**: November 21, 2025
