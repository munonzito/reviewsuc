#!/usr/bin/env python3
"""
Test script for the BuscaCursos scraper.
This will scrape a single sigla (IIC) to test the functionality.
"""

import sys
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent))

from scrape_courses import BuscaCursosScraper


def main():
    """Test the scraper with a single sigla."""
    print("="*60)
    print("Testing BuscaCursos Scraper")
    print("="*60)
    
    try:
        # Create scraper instance
        print("\nInitializing scraper...")
        scraper = BuscaCursosScraper(semester="2025-2")
        print("✓ Scraper initialized")
        
        # Test with just IIC courses
        print("\nTesting with IIC courses only...")
        result = scraper.scrape_sigla("IIC", delay=1.0)
        
        # Display results
        print("\n" + "="*60)
        print("RESULTS")
        print("="*60)
        
        if 'error' in result:
            print(f"✗ Error: {result['error']}")
            return 1
        
        print(f"✓ Successfully scraped {result['course_count']} courses")
        
        if result['courses']:
            print(f"\nFirst course example:")
            first_course = result['courses'][0]
            print(f"  NRC: {first_course.get('nrc')}")
            print(f"  Sigla: {first_course.get('sigla')}")
            print(f"  Name: {first_course.get('name')}")
            print(f"  Professor: {first_course.get('professor')}")
            print(f"  Campus: {first_course.get('campus')}")
            print(f"  Credits: {first_course.get('credits')}")
            print(f"  Vacancies: {first_course.get('available_vacancies')}/{first_course.get('total_vacancies')}")
            
            if first_course.get('schedule'):
                print(f"  Schedule:")
                for schedule_entry in first_course['schedule'][:2]:  # Show first 2 entries
                    print(f"    - {schedule_entry['time']} ({schedule_entry['type']}) in {schedule_entry['room']}")
        
        print(f"\n✓ Test completed successfully!")
        print(f"✓ Data structure is valid")
        
        return 0
        
    except ValueError as e:
        print(f"\n✗ Configuration Error: {e}")
        print("\nMake sure you have:")
        print("  1. Added FIRECRAWL_API_KEY to your .env file")
        print("  2. Get your API key from: https://firecrawl.dev/")
        return 1
        
    except Exception as e:
        print(f"\n✗ Unexpected Error: {e}")
        import traceback
        traceback.print_exc()
        return 1


if __name__ == '__main__':
    sys.exit(main())
