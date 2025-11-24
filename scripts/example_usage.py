#!/usr/bin/env python3
"""
Example usage of the BuscaCursos scraper.
This demonstrates different ways to use the scraper.
"""

import sys
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent))

from scrape_courses import BuscaCursosScraper


def example_1_scrape_all_engineering():
    """Example 1: Scrape all engineering courses."""
    print("\n" + "="*60)
    print("Example 1: Scrape ALL Engineering Courses")
    print("="*60)
    
    scraper = BuscaCursosScraper(semester="2025-2")
    
    # This will scrape all 19 engineering siglas
    # Results will be saved to: data/courses_2025_2_TIMESTAMP.json
    results = scraper.scrape_all(delay=2.0)
    
    print(f"\nTotal courses scraped: {results['metadata']['summary']['total_courses_scraped']}")
    print(f"Output saved to: scripts/data/courses_2025_2_latest.json")


def example_2_scrape_specific_siglas():
    """Example 2: Scrape only specific siglas."""
    print("\n" + "="*60)
    print("Example 2: Scrape Specific Siglas (IIC and ICS only)")
    print("="*60)
    
    scraper = BuscaCursosScraper(semester="2025-2")
    
    # Scrape only Computer Science related courses
    results = scraper.scrape_all(
        siglas=['IIC', 'ICS'],
        delay=2.0
    )
    
    print(f"\nTotal courses scraped: {results['metadata']['summary']['total_courses_scraped']}")


def example_3_scrape_single_sigla():
    """Example 3: Scrape a single sigla."""
    print("\n" + "="*60)
    print("Example 3: Scrape Single Sigla (IIC only)")
    print("="*60)
    
    scraper = BuscaCursosScraper(semester="2025-2")
    
    # Scrape just one sigla
    result = scraper.scrape_sigla('IIC', delay=1.0)
    
    print(f"\nCourses found: {result['course_count']}")
    
    # Print some course details
    if result['courses']:
        print("\nSample courses:")
        for course in result['courses'][:3]:  # Show first 3
            print(f"  - {course['sigla']} Sec {course['section']}: {course['name']}")
            print(f"    Professor: {course['professor']}, Credits: {course['credits']}")


def example_4_analyze_data():
    """Example 4: Load and analyze scraped data."""
    print("\n" + "="*60)
    print("Example 4: Analyze Previously Scraped Data")
    print("="*60)
    
    import json
    
    # Load the latest scraped data
    data_file = Path(__file__).parent / 'data' / 'courses_2025_2_latest.json'
    
    if not data_file.exists():
        print("No data file found. Run a scrape first!")
        return
    
    with open(data_file, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    # Analyze the data
    print(f"Semester: {data['metadata']['semester']}")
    print(f"Scraped at: {data['metadata']['scraped_at']}")
    print(f"Total siglas: {data['metadata']['total_siglas']}")
    print(f"Total courses: {data['metadata']['summary']['total_courses_scraped']}")
    
    # Find courses with most vacancies
    print("\nTop 5 courses with most available vacancies:")
    all_courses = []
    for sigla_data in data['data'].values():
        all_courses.extend(sigla_data['courses'])
    
    # Sort by available vacancies
    sorted_courses = sorted(
        all_courses,
        key=lambda x: x.get('available_vacancies', 0),
        reverse=True
    )
    
    for course in sorted_courses[:5]:
        print(f"  {course['sigla']} - {course['name']}")
        print(f"    Available: {course['available_vacancies']}/{course['total_vacancies']}")
        print(f"    Professor: {course['professor']}")
        print()


def example_5_filter_by_professor():
    """Example 5: Find all courses taught by a specific professor."""
    print("\n" + "="*60)
    print("Example 5: Find Courses by Professor")
    print("="*60)
    
    import json
    
    data_file = Path(__file__).parent / 'data' / 'courses_2025_2_latest.json'
    
    if not data_file.exists():
        print("No data file found. Run a scrape first!")
        return
    
    with open(data_file, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    # Example: Find all courses taught by "Munoz Jorge"
    professor_name = "Munoz Jorge"
    
    courses_by_professor = []
    for sigla_data in data['data'].values():
        for course in sigla_data['courses']:
            if professor_name in course.get('professor', ''):
                courses_by_professor.append(course)
    
    print(f"Found {len(courses_by_professor)} courses taught by {professor_name}:")
    for course in courses_by_professor:
        print(f"  {course['sigla']}-{course['section']}: {course['name']}")


def main():
    """Run all examples."""
    print("\n" + "#"*60)
    print("# BuscaCursos Scraper - Usage Examples")
    print("#"*60)
    
    print("\nThis file demonstrates different ways to use the scraper.")
    print("Uncomment the example you want to run in the main() function.")
    
    # Uncomment one of these to run:
    
    # example_1_scrape_all_engineering()  # WARNING: This scrapes all 19 siglas
    # example_2_scrape_specific_siglas()
    example_3_scrape_single_sigla()  # Recommended for testing
    # example_4_analyze_data()
    # example_5_filter_by_professor()
    
    print("\n" + "#"*60)
    print("# Done!")
    print("#"*60)


if __name__ == '__main__':
    try:
        main()
    except ValueError as e:
        print(f"\n✗ Configuration Error: {e}")
        print("\nMake sure FIRECRAWL_API_KEY is set in your .env file")
        sys.exit(1)
    except Exception as e:
        print(f"\n✗ Error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
