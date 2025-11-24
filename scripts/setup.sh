#!/bin/bash

# Setup script for BuscaCursos scraper
# This script sets up the environment and prepares everything for scraping

set -e  # Exit on error

echo "======================================================================"
echo " BuscaCursos UC Scraper - Setup"
echo "======================================================================"
echo ""

# Check if we're in the scripts directory
if [ ! -f "scrape_courses.py" ]; then
    echo "Error: Please run this script from the scripts directory"
    exit 1
fi

# Check Python version
echo "Checking Python version..."
python3 --version
echo ""

# Activate virtual environment
echo "Activating virtual environment..."
if [ ! -d "venv" ]; then
    echo "Error: Virtual environment not found!"
    echo "Please create it first with: python3 -m virtualenv venv"
    exit 1
fi

source venv/bin/activate
echo "✓ Virtual environment activated"
echo ""

# Install dependencies
echo "Installing dependencies..."
pip install -q -r requirements.txt
echo "✓ Dependencies installed"
echo ""

# Check for Firecrawl API key
echo "Checking for Firecrawl API key..."
if [ -f "../.env" ]; then
    if grep -q "FIRECRAWL_API_KEY" ../.env; then
        echo "✓ FIRECRAWL_API_KEY found in .env file"
    else
        echo "⚠ Warning: FIRECRAWL_API_KEY not found in .env file"
        echo ""
        echo "Please add your Firecrawl API key to the .env file:"
        echo "  1. Get an API key from: https://firecrawl.dev/"
        echo "  2. Add to ../.env: FIRECRAWL_API_KEY=fc-your-api-key-here"
        echo ""
    fi
else
    echo "⚠ Warning: .env file not found"
    echo ""
    echo "Please create a .env file in the parent directory with:"
    echo "  FIRECRAWL_API_KEY=fc-your-api-key-here"
    echo ""
fi
echo ""

# Create data directory
echo "Creating data directory..."
mkdir -p data
echo "✓ Data directory created"
echo ""

# Make scripts executable
echo "Making scripts executable..."
chmod +x scrape_courses.py test_scraper.py example_usage.py
echo "✓ Scripts are now executable"
echo ""

echo "======================================================================"
echo " Setup Complete!"
echo "======================================================================"
echo ""
echo "Next steps:"
echo "  1. Make sure you have FIRECRAWL_API_KEY in ../.env"
echo "  2. Test the scraper: ./venv/bin/python test_scraper.py"
echo "  3. Run example usage: ./venv/bin/python example_usage.py"
echo "  4. Scrape all courses: ./venv/bin/python scrape_courses.py"
echo ""
echo "For more information, see README.md"
echo ""
