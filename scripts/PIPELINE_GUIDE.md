# Complete Pipeline Guide: BuscaCursos → Firestore

This guide explains the complete pipeline for scraping UC engineering courses and uploading them to your Firestore database.

## 🎯 Overview

The pipeline consists of 3 steps:

1. **Scrape** - Get course data from buscacursos.uc.cl using Firecrawl
2. **Transform** - Convert to Firestore-compatible format
3. **Upload** - Import into your Firebase/Firestore database

## 📋 Prerequisites

✅ Python 3.7+ installed  
✅ Virtual environment created (`venv/`)  
✅ All dependencies installed (`firebase-admin`, `firecrawl-py`, etc.)  
✅ **Firecrawl API key** (get from [firecrawl.dev](https://firecrawl.dev/))  
✅ **Firebase credentials** in `.env` file (already configured)

## 🚀 Quick Start (One Command)

```bash
# Run the entire pipeline in one command
python run_pipeline.py
```

This will:
1. Scrape all 19 engineering siglas
2. Transform to Firestore format
3. Upload to your Firebase database

## 📝 Step-by-Step (Individual Scripts)

### Step 1: Scrape Courses

```bash
# Scrape all engineering courses
python scrape_courses.py

# Or scrape specific siglas only
python scrape_courses.py --siglas IIC ICS

# Different semester
python scrape_courses.py --semester 2025-1
```

**Output**: `data/courses_2025_2_latest.json`

### Step 2: Transform to Firestore Format

```bash
python transform_to_firestore.py
```

**What it does**:
- Groups courses by code (combines sections)
- Aggregates professors from all sections
- Maps sigla prefixes to department names
- Converts to your app's Course interface

**Output**: `data/firestore_courses_latest.json`

### Step 3: Upload to Firestore

```bash
# Test upload first (dry run)
python upload_to_firestore.py --dry-run

# Actual upload
python upload_to_firestore.py

# Update existing courses
python upload_to_firestore.py --update-existing
```

**Result**: Courses now in your Firestore database!

## 🔄 Data Transformation

### Input Format (Scraped)
```json
{
  "data": {
    "IIC": {
      "courses": [
        {
          "nrc": "12154",
          "sigla": "IIC1005",
          "section": 1,
          "name": "Computación: Ciencia y Tecnología...",
          "professor": "Munoz Jorge",
          "credits": 10,
          "campus": "San Joaquín",
          "total_vacancies": 140,
          "available_vacancies": 20,
          "schedule": [...]
        }
      ]
    }
  }
}
```

### Output Format (Firestore)
```json
{
  "code": "IIC1005",
  "name": "Computación: Ciencia y Tecnología del Mundo Digital",
  "department": "Computación",
  "credits": 10,
  "averageRating": 0,
  "totalReviews": 0,
  "professors": ["Munoz Jorge"],
  "createdAt": "2025-11-21T...",
  "updatedAt": "2025-11-21T..."
}
```

### Key Changes
1. **Multiple sections combined**: IIC1005-1, IIC1005-2 → single "IIC1005" course
2. **Professors aggregated**: All professors from all sections collected
3. **Department mapped**: IIC → "Computación"
4. **Schema matched**: Fits your TypeScript `Course` interface
5. **Ready for reviews**: Has `averageRating` and `totalReviews` fields

## 📊 Department Mapping

The transformation maps sigla prefixes to department names:

| Sigla | Department |
|-------|-----------|
| IIC | Computación |
| ICS | Ciencias de la Computación |
| IDI | Diseño |
| IAC | Acústica |
| IBM | Biomédica |
| ICC | Construcción Civil |
| ICE | Civil Eléctrica |
| ICH | Civil Hidráulica |
| ICM | Civil de Minas |
| ICT | Civil de Transporte |
| IDT | Diseño y Tecnología |
| IEE | Eléctrica |
| IEG | Estructural y Geotécnica |
| IEN | Energía |
| IIQ | Industrial y de Sistemas |
| IMI | Minería |
| IMM | Materiales y Manufactura |
| IMT | Mecánica y de Transporte |
| IND | Industrial |

## 🛠️ Advanced Usage

### Run Specific Parts Only

```bash
# Just scrape (skip transform and upload)
python run_pipeline.py --skip-upload

# Transform and upload existing data
python run_pipeline.py --skip-scrape

# Dry run (test without uploading)
python run_pipeline.py --dry-run
```

### Scrape Specific Siglas

```bash
# Only computer science courses
python run_pipeline.py --siglas IIC ICS
```

### Update Existing Courses

```bash
# By default, existing courses are skipped
# Use --update-existing to overwrite them
python run_pipeline.py --update-existing
```

## 📁 Output Files

All data is saved in `scripts/data/`:

```
data/
├── courses_2025_2_latest.json          # Scraped data (latest)
├── courses_2025_2_20251121_010000.json # Scraped data (timestamped)
├── firestore_courses_latest.json       # Transformed (latest)
└── firestore_courses_20251121_010000.json # Transformed (timestamped)
```

## ✅ Validation

Before uploading, the scripts validate:

- ✅ Required fields present
- ✅ Data types correct
- ✅ Course codes valid
- ✅ Firebase credentials configured
- ✅ No duplicate entries

## 🔍 Viewing Results

### In Your Web App
```
http://localhost:3000/cursos
```

### In Firebase Console
```
https://console.firebase.google.com/
→ Firestore Database
→ courses collection
```

### Query via API
```bash
curl http://localhost:3000/api/courses
```

## 🚨 Troubleshooting

### "No scraped data found"
```bash
# Run scraper first
python scrape_courses.py
```

### "Firebase credentials missing"
Check that your `.env` file has:
```
GOOGLE_SERVICE_ACCOUNT_PROJECT_ID=...
GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY=...
GOOGLE_SERVICE_ACCOUNT_CLIENT_EMAIL=...
```

### "Firecrawl API key missing"
Add to `.env`:
```
FIRECRAWL_API_KEY=fc-your-key-here
```

### Courses not showing in app
1. Check Firestore console to verify upload
2. Restart your Nuxt dev server: `npm run dev`
3. Clear browser cache and reload

## 📈 Monitoring

### During Scraping
- Progress shown in terminal
- Errors reported per sigla
- Summary at end

### During Upload
- Each course operation logged
- Counts: new, updated, skipped
- Errors highlighted

## 🔄 Updating Courses

To refresh course data:

```bash
# Option 1: Add new courses only
python run_pipeline.py

# Option 2: Update everything
python run_pipeline.py --update-existing
```

**Recommendation**: Run at the start of each semester to get latest course offerings.

## 💡 Tips

### For Development
- Use `--dry-run` to test without uploading
- Use `--siglas IIC` to test with one department
- Check `firestore_courses_latest.json` before uploading

### For Production
- Run complete pipeline: `python run_pipeline.py`
- Schedule with cron for automatic updates
- Monitor Firestore usage/quotas

### For Debugging
- Each script can run independently
- Check intermediate JSON files
- Use `--help` on any script for options

## 🔗 Related Documentation

- [QUICK_START.md](QUICK_START.md) - Getting started
- [README.md](README.md) - Full scraper documentation
- [FIRECRAWL_INFO.md](FIRECRAWL_INFO.md) - Firecrawl details
- [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) - Project overview

## 📞 Need Help?

1. Check error messages carefully
2. Review this guide
3. Check Firestore Console for data
4. Verify credentials in `.env`

## 🎉 Success!

Once uploaded, your courses will be available in:
- ✅ Web app at `/cursos`
- ✅ API endpoint `/api/courses`
- ✅ Firestore database
- ✅ Ready for student reviews!

---

**Happy Course Loading! 📚**
