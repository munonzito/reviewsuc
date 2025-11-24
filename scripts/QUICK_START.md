# Quick Start Guide

Get up and running with the BuscaCursos scraper in 3 steps!

## Prerequisites

✅ Python 3.7+ installed  
✅ Virtual environment already created (`venv/`)  
✅ Firecrawl API key (get from [firecrawl.dev](https://firecrawl.dev/))

## Step 1: Add API Key

Add your Firecrawl API key to the `.env` file in the **parent directory**:

```bash
# Edit: /Users/martinmunoz/projects/preuai_projects/reviewsuc/.env
# Add this line:
FIRECRAWL_API_KEY=fc-your-api-key-here
```

## Step 2: Activate Environment & Install Dependencies

```bash
cd /Users/martinmunoz/projects/preuai_projects/reviewsuc/scripts

# Activate virtual environment
source venv/bin/activate

# Install dependencies (if not already done)
pip install -r requirements.txt
```

Or simply run the setup script:

```bash
./setup.sh
```

## Step 3: Run the Scraper

### Option A: Test with One Sigla (Recommended First)

```bash
python test_scraper.py
```

This will scrape just IIC courses to verify everything works.

### Option B: Run Example Script

```bash
python example_usage.py
```

Edit the file to uncomment different examples.

### Option C: Scrape All Engineering Courses

```bash
# Scrape all 19 engineering siglas
python scrape_courses.py

# Or specific ones only
python scrape_courses.py --siglas IIC ICS

# Different semester
python scrape_courses.py --semester 2025-1
```

## What Happens Next?

1. The scraper fetches course data from buscacursos.uc.cl
2. Progress is shown in the terminal
3. Results are saved to `data/courses_2025_2_TIMESTAMP.json`
4. A "latest" version is also saved for easy access

## Viewing Results

```bash
# Pretty print the JSON
cat data/courses_2025_2_latest.json | python -m json.tool | less

# Or use Python
python
>>> import json
>>> with open('data/courses_2025_2_latest.json') as f:
...     data = json.load(f)
>>> data['metadata']['summary']
```

## Troubleshooting

### "Firecrawl API key is required"

- Make sure `FIRECRAWL_API_KEY` is in the `.env` file (parent directory)
- Check for typos in the variable name
- Ensure the key starts with `fc-`

### "Module not found"

- Activate the virtual environment: `source venv/bin/activate`
- Install dependencies: `pip install -r requirements.txt`

### Rate limiting errors

- Increase delay: `python scrape_courses.py --delay 5.0`
- Check your Firecrawl account limits
- Wait a few minutes and try again

## Next Steps

- Read `README.md` for detailed documentation
- Check `FIRECRAWL_INFO.md` to understand how Firecrawl works
- Explore `example_usage.py` for data analysis examples
- Customize `scrape_courses.py` for your specific needs

## Support

- Firecrawl docs: https://docs.firecrawl.dev/
- BuscaCursos: https://buscacursos.uc.cl/
- Issues? Check the error message and README troubleshooting section

---

**Happy Scraping! 🚀**
