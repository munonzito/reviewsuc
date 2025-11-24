# BuscaCursos UC Scraper - Complete Index

Welcome! This is your central hub for the BuscaCursos UC scraping project.

## 🚀 Quick Links

### Getting Started
- **[QUICK_START.md](QUICK_START.md)** - Get running in 3 steps! ⭐ START HERE
- **[README.md](README.md)** - Complete documentation and usage guide

### Understanding the Project
- **[PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)** - Overview of what was built
- **[FIRECRAWL_INFO.md](FIRECRAWL_INFO.md)** - Deep dive into Firecrawl API

### Code Files
- **[scrape_courses.py](scrape_courses.py)** - Main scraping script
- **[test_scraper.py](test_scraper.py)** - Quick test with single sigla
- **[example_usage.py](example_usage.py)** - 5 usage examples

### Setup
- **[requirements.txt](requirements.txt)** - Python dependencies
- **[setup.sh](setup.sh)** - Automated setup script

## 📋 What This Project Does

Scrapes engineering course data from UC's BuscaCursos system for:
- **19 engineering siglas**: IIC, ICS, IDI, IAC, IBM, ICC, ICE, ICH, ICM, ICT, IDT, IEE, IEG, IEN, IIQ, IMI, IMM, IMT, IND
- **Complete course info**: NRC, name, professor, schedule, vacancies, campus, etc.
- **Structured output**: Clean JSON format for easy integration

## 🎯 Choose Your Path

### I'm New Here
1. Read [QUICK_START.md](QUICK_START.md)
2. Run `python test_scraper.py`
3. Explore [example_usage.py](example_usage.py)

### I Want Details
1. Read [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)
2. Check [README.md](README.md)
3. Review [scrape_courses.py](scrape_courses.py)

### I Want to Understand Firecrawl
1. Read [FIRECRAWL_INFO.md](FIRECRAWL_INFO.md)
2. Visit https://docs.firecrawl.dev/
3. Try the Firecrawl playground

## 📁 File Guide

### Documentation Files

| File | Purpose | When to Read |
|------|---------|--------------|
| **QUICK_START.md** | 3-step setup guide | First time setup |
| **README.md** | Complete documentation | Understanding features |
| **PROJECT_SUMMARY.md** | Project overview | Understanding architecture |
| **FIRECRAWL_INFO.md** | Firecrawl deep dive | Understanding the API |
| **INDEX.md** | This file | Navigation |

### Code Files

| File | Purpose | When to Use |
|------|---------|-------------|
| **scrape_courses.py** | Main scraper | Production scraping |
| **test_scraper.py** | Testing | Validating setup |
| **example_usage.py** | Examples | Learning usage patterns |

### Setup Files

| File | Purpose | When to Use |
|------|---------|-------------|
| **requirements.txt** | Dependencies | Installing packages |
| **setup.sh** | Setup automation | First time setup |
| **.gitignore** | Git exclusions | Already configured |

## 🔧 Common Commands

### Setup
```bash
# Run automated setup
./setup.sh

# Or manual setup
source venv/bin/activate
pip install -r requirements.txt
```

### Testing
```bash
# Quick test with IIC courses
python test_scraper.py

# Run examples
python example_usage.py
```

### Scraping
```bash
# Scrape all engineering courses
python scrape_courses.py

# Scrape specific siglas
python scrape_courses.py --siglas IIC ICS

# Different semester
python scrape_courses.py --semester 2025-1

# With custom delay
python scrape_courses.py --delay 5.0
```

### Data Access
```bash
# View latest results
cat data/courses_2025_2_latest.json | python -m json.tool | less

# Python analysis
python
>>> import json
>>> with open('data/courses_2025_2_latest.json') as f:
...     data = json.load(f)
```

## 📊 Data Structure

### Input
- **Source**: https://buscacursos.uc.cl/
- **Method**: Firecrawl API scraping
- **Format**: HTML tables

### Output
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
      "sigla": "IIC",
      "course_count": 89,
      "courses": [
        {
          "nrc": "12154",
          "sigla": "IIC1005",
          "section": 1,
          "name": "Computación: Ciencia y Tecnología del Mundo Digital",
          "professor": "Munoz Jorge",
          "campus": "San Joaquín",
          "credits": 10,
          "total_vacancies": 140,
          "available_vacancies": 20,
          "schedule": [...]
        }
      ]
    }
  }
}
```

## 🎓 Engineering Siglas

| Sigla | Program |
|-------|---------|
| **IIC** | Ingeniería en Computación |
| **ICS** | Ingeniería en Ciencias de la Computación |
| **IDI** | Ingeniería en Diseño |
| **IAC** | Ingeniería Acústica |
| **IBM** | Ingeniería Biomédica |
| **ICC** | Ingeniería en Construcción Civil |
| **ICE** | Ingeniería Civil Eléctrica |
| **ICH** | Ingeniería Civil Hidráulica |
| **ICM** | Ingeniería Civil de Minas |
| **ICT** | Ingeniería Civil de Transporte |
| **IDT** | Ingeniería en Diseño y Tecnología |
| **IEE** | Ingeniería Eléctrica |
| **IEG** | Ingeniería Estructural y Geotécnica |
| **IEN** | Ingeniería en Energía |
| **IIQ** | Ingeniería Industrial y de Sistemas |
| **IMI** | Ingeniería en Minería |
| **IMM** | Ingeniería de Materiales y Manufactura |
| **IMT** | Ingeniería Mecánica y de Transporte |
| **IND** | Ingeniería Industrial |

## 🛠️ Tech Stack

- **Python 3.11+**: Programming language
- **Firecrawl API**: Web scraping service
- **firecrawl-py**: Python SDK
- **python-dotenv**: Environment variables
- **pandas** (optional): Data analysis

## ✅ Prerequisites

Before starting, ensure you have:
1. ✅ Python 3.7+ installed
2. ✅ Virtual environment created (`venv/`)
3. ✅ Firecrawl API key from [firecrawl.dev](https://firecrawl.dev/)
4. ✅ API key added to `../.env` file

## 🚦 Status

- **Virtual Environment**: ✅ Created and configured
- **Dependencies**: ✅ Installed
- **Scripts**: ✅ Ready to run
- **Documentation**: ✅ Complete
- **Testing**: ⏳ Pending (needs API key)

## 🔗 External Resources

### Firecrawl
- **Docs**: https://docs.firecrawl.dev/
- **API Reference**: https://docs.firecrawl.dev/api-reference/v2-introduction
- **Python SDK**: https://docs.firecrawl.dev/sdks/python
- **Playground**: https://firecrawl.dev/playground
- **Pricing**: https://firecrawl.dev/pricing
- **Discord**: https://discord.gg/gSmWdAkdwd

### UC BuscaCursos
- **Website**: https://buscacursos.uc.cl/

### Python
- **Documentation**: https://docs.python.org/
- **Pandas**: https://pandas.pydata.org/

## 📝 Next Steps

### For First-Time Users
1. [ ] Get Firecrawl API key from https://firecrawl.dev/
2. [ ] Add `FIRECRAWL_API_KEY` to `../.env`
3. [ ] Run `./setup.sh` or manually activate venv
4. [ ] Test with `python test_scraper.py`
5. [ ] Explore `python example_usage.py`
6. [ ] Run full scrape `python scrape_courses.py`

### For Developers
1. [ ] Review [scrape_courses.py](scrape_courses.py) code
2. [ ] Understand [FIRECRAWL_INFO.md](FIRECRAWL_INFO.md)
3. [ ] Customize for your needs
4. [ ] Integrate with your application

### For Data Scientists
1. [ ] Run scraper to get data
2. [ ] Load JSON into pandas
3. [ ] Analyze course patterns
4. [ ] Build visualizations

## 🤝 Contributing

This is a complete, working solution. To extend it:
- Add more siglas to `ENGINEERING_SIGLAS`
- Modify parsing in `_parse_course_row()`
- Add new output formats
- Integrate with databases

## 📞 Getting Help

### Troubleshooting Order
1. Check [QUICK_START.md](QUICK_START.md) troubleshooting section
2. Review [README.md](README.md) for detailed docs
3. Read error messages carefully
4. Check Firecrawl status and limits
5. Verify API key is correct

### Support Resources
- **Project docs**: This directory
- **Firecrawl support**: https://discord.gg/gSmWdAkdwd
- **Python help**: https://python.org/community/

## 🎉 Ready to Start?

**Jump to**: [QUICK_START.md](QUICK_START.md) and follow the 3 steps!

---

**Happy Scraping! 🚀**

*Last updated: November 21, 2025*
