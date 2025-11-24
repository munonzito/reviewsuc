# BuscaCursos UC Scraper

This script scrapes engineering course data from UC's BuscaCursos system using the Firecrawl API.

## Features

- Scrapes all engineering courses for 19 different engineering "siglas" (course prefixes)
- Extracts comprehensive course information including:
  - Course code (NRC, Sigla)
  - Course name and professor
  - Schedule details (time, type, location)
  - Vacancy information (total, available, reserved)
  - Additional metadata (campus, credits, format, language, etc.)
- Saves results in structured JSON format
- Rate-limited to avoid overwhelming the server
- Detailed progress reporting and error handling

## Engineering Siglas Scraped

The script scrapes courses for the following engineering programs:

- **IIC** - Ingeniería en Computación
- **ICS** - Ingeniería en Ciencias de la Computación  
- **IDI** - Ingeniería en Diseño
- **IAC** - Ingeniería Acústica
- **IBM** - Ingeniería Biomédica
- **ICC** - Ingeniería en Construcción Civil
- **ICE** - Ingeniería Civil Eléctrica
- **ICH** - Ingeniería Civil Hidráulica
- **ICM** - Ingeniería Civil de Minas
- **ICT** - Ingeniería Civil de Transporte
- **IDT** - Ingeniería en Diseño y Tecnología
- **IEE** - Ingeniería Eléctrica
- **IEG** - Ingeniería Estructural y Geotécnica
- **IEN** - Ingeniería en Energía
- **IIQ** - Ingeniería Industrial y de Sistemas
- **IMI** - Ingeniería en Minería
- **IMM** - Ingeniería de Materiales y Manufactura
- **IMT** - Ingeniería Mecánica y de Transporte
- **IND** - Ingeniería Industrial

## Setup

### 1. Virtual Environment

The virtual environment is already created. To activate it:

```bash
# From the scripts directory
source venv/bin/activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Configure API Key

You need a Firecrawl API key to use this script. Get one at: https://firecrawl.dev/

Then add it to your `.env` file in the project root:

```bash
# Add to /Users/martinmunoz/projects/preuai_projects/reviewsuc/.env
FIRECRAWL_API_KEY=fc-your-api-key-here
```

Alternatively, you can:
- Set it as an environment variable: `export FIRECRAWL_API_KEY=your-key`
- Pass it as a command-line argument: `--api-key your-key`

## Usage

### Basic Usage (Scrape All Engineering Courses)

```bash
python scrape_courses.py
```

This will scrape all 19 engineering siglas for the current semester (2025-2 by default).

### Advanced Usage

#### Scrape Specific Siglas

```bash
# Scrape only Computer Science courses
python scrape_courses.py --siglas IIC ICS

# Scrape multiple specific siglas
python scrape_courses.py --siglas IIC IEE IMT
```

#### Specify Semester

```bash
# Scrape for first semester 2025
python scrape_courses.py --semester 2025-1

# Scrape for second semester 2024
python scrape_courses.py --semester 2024-2
```

#### Adjust Rate Limiting

```bash
# Use 5 second delay between requests (slower, safer)
python scrape_courses.py --delay 5.0

# Use 1 second delay (faster, may hit rate limits)
python scrape_courses.py --delay 1.0
```

#### Combine Options

```bash
python scrape_courses.py --semester 2025-1 --siglas IIC ICS --delay 3.0
```

## Output

The script saves results in two formats:

1. **Timestamped file**: `data/courses_2025_2_YYYYMMDD_HHMMSS.json`
2. **Latest file**: `data/courses_2025_2_latest.json` (always contains the most recent scrape)

### Output Structure

```json
{
  "metadata": {
    "semester": "2025-2",
    "scraped_at": "2025-11-21T...",
    "total_siglas": 19,
    "siglas": ["IIC", "ICS", ...],
    "summary": {
      "successful_siglas": 19,
      "failed_siglas": 0,
      "total_courses_scraped": 450
    }
  },
  "data": {
    "IIC": {
      "sigla": "IIC",
      "semester": "2025-2",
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
          "reserved_vacancies": 120,
          "schedule": [
            {
              "time": "M-J:2",
              "type": "CLAS",
              "room": "A1"
            },
            {
              "time": "M-J:5",
              "type": "AYU",
              "room": "B11"
            }
          ],
          "permite_retiro": true,
          "taught_in_english": false,
          "requires_special_approval": false,
          "format": "Presencial"
        },
        ...
      ]
    },
    ...
  }
}
```

### Field Descriptions

- **nrc**: Unique course identifier
- **sigla**: Course code (e.g., IIC1103)
- **section**: Section number
- **name**: Full course name
- **professor**: Professor name(s)
- **campus**: Campus location
- **credits**: Number of credits
- **total_vacancies**: Total slots
- **available_vacancies**: Open slots
- **reserved_vacancies**: Reserved slots
- **schedule**: Array of schedule entries
  - **time**: Day and period (L=Monday, M=Tuesday, W=Wednesday, J=Thursday, V=Friday, S=Saturday)
  - **type**: Activity type (CLAS=Lecture, AYU=Teaching Assistant, LAB=Laboratory, TAL=Workshop, etc.)
  - **room**: Room location
- **permite_retiro**: Whether withdrawal is allowed
- **taught_in_english**: Whether taught in English
- **requires_special_approval**: Whether special approval is needed
- **format**: Course format (Presencial, Híbrido, Online, Remoto)

## How It Works

The scraper uses Firecrawl's powerful web scraping capabilities to:

1. **Build URLs**: Constructs search URLs for each engineering sigla
2. **Scrape Data**: Uses Firecrawl to fetch and parse the HTML/Markdown
3. **Parse Courses**: Extracts structured course data using regex patterns
4. **Save Results**: Stores data in JSON format with metadata
5. **Rate Limiting**: Adds delays between requests to be respectful to the server

### Why Firecrawl?

Firecrawl is used because:
- It handles JavaScript-rendered content
- Bypasses anti-bot protection
- Provides clean markdown output
- Has built-in rate limiting and retries
- Offers both HTML and markdown formats

## Troubleshooting

### "Firecrawl API key is required"

Make sure you've added `FIRECRAWL_API_KEY` to your `.env` file or passed it as an argument.

### "Missing required package"

Install dependencies:
```bash
pip install -r requirements.txt
```

### "Module not found" errors

Make sure you've activated the virtual environment:
```bash
source venv/bin/activate
```

### Rate Limiting Errors

If you get rate limit errors, increase the delay:
```bash
python scrape_courses.py --delay 5.0
```

## Data Analysis Example

Here's how you can analyze the scraped data:

```python
import json
import pandas as pd

# Load the data
with open('data/courses_2025_2_latest.json', 'r') as f:
    data = json.load(f)

# Convert to DataFrame
all_courses = []
for sigla, sigla_data in data['data'].items():
    for course in sigla_data['courses']:
        course['sigla_prefix'] = sigla
        all_courses.append(course)

df = pd.DataFrame(all_courses)

# Analyze
print(f"Total courses: {len(df)}")
print(f"\nCourses by campus:")
print(df['campus'].value_counts())
print(f"\nAverage credits: {df['credits'].mean():.1f}")
print(f"\nMost popular professors:")
print(df['professor'].value_counts().head(10))
```

## Notes

- The script is designed to be respectful of the UC servers with built-in rate limiting
- Default delay is 2 seconds between requests
- All times are in Chilean timezone
- Schedule notation: L (Lunes/Monday), M (Martes/Tuesday), W (Miércoles/Wednesday), J (Jueves/Thursday), V (Viernes/Friday), S (Sábado/Saturday)

## License

This script is for educational and research purposes only. Please respect UC's terms of service when using this tool.
