#!/usr/bin/env python3
"""
Script to scrape engineering courses from buscacursos.uc.cl using Firecrawl API.

This script scrapes all engineering courses from UC's course search system for different
engineering "siglas" (course prefixes) and saves the data in structured JSON format.

Requirements:
    - Python 3.7+
    - firecrawl-py package
    - python-dotenv package

Usage:
    python scrape_courses.py

Environment Variables:
    - FIRECRAWL_API_KEY: Your Firecrawl API key (required)
    - SEMESTER: Semester to scrape (default: 2025-2)
"""

import os
import json
import time
from datetime import datetime
from typing import Dict, List, Any
from pathlib import Path
import re

# Check if running in virtual environment
try:
    from firecrawl import Firecrawl
    from dotenv import load_dotenv
except ImportError as e:
    print(f"Error: Missing required package: {e}")
    print("\nPlease install required packages:")
    print("  pip install firecrawl-py python-dotenv")
    exit(1)

# Load environment variables from parent directory
env_path = Path(__file__).parent.parent / '.env'
load_dotenv(env_path)


class BuscaCursosScraper:
    """Scraper for UC's BuscaCursos system."""
    
    # All engineering course siglas
    ENGINEERING_SIGLAS = [
        'IIC',  # Ingeniería en Computación
        'ICS',  # Ingeniería en Ciencias de la Computación
        'IDI',  # Ingeniería en Diseño
        'IAC',  # Ingeniería Acústica
        'IBM',  # Ingeniería Biomédica
        'ICC',  # Ingeniería en Construcción Civil
        'ICE',  # Ingeniería Civil Eléctrica
        'ICH',  # Ingeniería Civil Hidráulica
        'ICM',  # Ingeniería Civil de Minas
        'ICT',  # Ingeniería Civil de Transporte
        'IDT',  # Ingeniería en Diseño y Tecnología
        'IEE',  # Ingeniería Eléctrica
        'IEG',  # Ingeniería Estructural y Geotécnica
        'IEN',  # Ingeniería en Energía
        'IIQ',  # Ingeniería Industrial y de Sistemas
        'IMI',  # Ingeniería en Minería
        'IMM',  # Ingeniería de Materiales y Manufactura
        'IMT',  # Ingeniería Mecánica y de Transporte
        'IND',  # Ingeniería Industrial
    ]
    
    BASE_URL = "https://buscacursos.uc.cl/"
    
    def __init__(self, api_key: str = None, semester: str = "2025-2"):
        """
        Initialize the scraper.
        
        Args:
            api_key: Firecrawl API key. If None, will try to get from environment.
            semester: Semester to scrape (e.g., "2025-2" for second semester 2025)
        """
        self.api_key = api_key or os.getenv('FIRECRAWL_API_KEY')
        if not self.api_key:
            raise ValueError(
                "Firecrawl API key is required. Set FIRECRAWL_API_KEY environment variable "
                "or pass it as an argument."
            )
        
        self.firecrawl = Firecrawl(api_key=self.api_key)
        self.semester = semester
        self.output_dir = Path(__file__).parent / 'data'
        self.output_dir.mkdir(exist_ok=True)
        
    def build_search_url(self, sigla: str) -> str:
        """
        Build the search URL for a specific course sigla.
        
        Args:
            sigla: Course prefix (e.g., "IIC")
            
        Returns:
            Complete URL for searching courses with that sigla
        """
        params = {
            'cxml_semestre': self.semester,
            'cxml_sigla': sigla,
            'cxml_nrc': '',
            'cxml_nombre': '',
            'cxml_categoria': 'TODOS',
            'cxml_area_fg': 'TODOS',
            'cxml_formato_cur': 'TODOS',
            'cxml_profesor': '',
            'cxml_campus': 'TODOS',
            'cxml_unidad_academica': 'TODOS',
            'cxml_horario_tipo_busqueda': 'si_tenga',
            'cxml_horario_tipo_busqueda_actividad': 'TODOS',
            'cxml_periodo': 'TODOS',
            'cxml_escuela': 'TODOS',
            'cxml_nivel': 'TODOS'
        }
        
        query_string = '&'.join([f"{k}={v}" for k, v in params.items()])
        return f"{self.BASE_URL}?{query_string}#resultados"
    
    def parse_course_data(self, markdown: str, html: str) -> List[Dict[str, Any]]:
        """
        Parse course data from scraped markdown and HTML.
        
        Args:
            markdown: Scraped markdown content
            html: Scraped HTML content
            
        Returns:
            List of course dictionaries
        """
        courses = []
        
        # The data is in a table format. We'll use regex to extract course information
        # from the HTML since it has more structured data
        
        # Pattern to find table rows with course data
        row_pattern = r'<tr class="resultadosRow(?:Par|Impar)">(.*?)</tr>'
        rows = re.findall(row_pattern, html, re.DOTALL)
        
        for row in rows:
            try:
                course = self._parse_course_row(row)
                if course:
                    courses.append(course)
            except Exception as e:
                print(f"Warning: Error parsing course row: {e}")
                continue
        
        return courses
    
    def _parse_course_row(self, row_html: str) -> Dict[str, Any]:
        """
        Parse a single course row from HTML.
        
        Args:
            row_html: HTML content of a single table row
            
        Returns:
            Dictionary with course information
        """
        # Extract NRC
        nrc_match = re.search(r'<td[^>]*>(\d{5})</td>', row_html)
        nrc = nrc_match.group(1) if nrc_match else None
        
        # Extract sigla (course code)
        # Pattern modified to match any 3-letter sigla followed by 4 digits and optional letter
        sigla_match = re.search(r'[A-Z]{3}\d{4}[A-Z]?', row_html)
        sigla = sigla_match.group(0) if sigla_match else None
        
        # Extract section
        section_pattern = r'<td[^>]*>(\d+)</td>.*?<td[^>]*>(?:SI|NO)</td>'
        section_match = re.search(section_pattern, row_html)
        section = section_match.group(1) if section_match else None
        
        # Extract course name
        name_pattern = r'<td[^>]*>([^<]+)</td>.*?<td[^>]*><a[^>]*>([^<]+)</a>'
        name_match = re.search(r'title="[A-Z]{3}\d{4}[A-Z]? ([^"]+)"', row_html)
        name = name_match.group(1) if name_match else None
        
        # Extract professor
        prof_pattern = r'title="Ver todos los cursos de ([^"]+)">([^<]+)</a>'
        prof_match = re.search(prof_pattern, row_html)
        professor = prof_match.group(2) if prof_match else None
        
        # Extract campus
        campus_pattern = r'<td[^>]*>(San Joaquín|Casa Central|Lo Contador|Oriente|Villarrica|Campus Externo)</td>'
        campus_match = re.search(campus_pattern, row_html)
        campus = campus_match.group(1) if campus_match else None
        
        # Extract credits
        credits_pattern = r'<td[^>]*>(\d+)</td>.*?<td[^>]*>(\d+)</td>.*?<td[^>]*>(\d+)</td>'
        credits_match = re.search(credits_pattern, row_html)
        
        credits = None
        total_vacancies = None
        available_vacancies = None
        
        if credits_match:
            # Find all numbers in sequence
            numbers = re.findall(r'<td[^>]*text-align:center[^>]*>(\d+)</td>', row_html)
            if len(numbers) >= 3:
                credits = int(numbers[0])
                total_vacancies = int(numbers[1])
                available_vacancies = int(numbers[2])
        
        # Extract schedule
        schedule = self._extract_schedule(row_html)
        
        # Extract additional flags
        permite_retiro = 'SI' in row_html and re.search(r'Permite Retiro.*?SI', row_html) is not None
        ingles = re.search(r'¿Se dicta en inglés\?.*?SI', row_html) is not None
        aprob_especial = re.search(r'¿Requiere Aprob\. Especial\?.*?SI', row_html) is not None
        
        # Extract format
        formato_match = re.search(r'(Presencial|Híbrido|Online|Remoto)', row_html)
        formato = formato_match.group(1) if formato_match else None
        
        if not nrc or not sigla:
            return None
        
        return {
            'nrc': nrc,
            'sigla': sigla,
            'section': int(section) if section else None,
            'name': name,
            'professor': professor,
            'campus': campus,
            'credits': credits,
            'total_vacancies': total_vacancies,
            'available_vacancies': available_vacancies,
            'reserved_vacancies': (total_vacancies - available_vacancies) if (total_vacancies and available_vacancies) else None,
            'schedule': schedule,
            'permite_retiro': permite_retiro,
            'taught_in_english': ingles,
            'requires_special_approval': aprob_especial,
            'format': formato,
        }
    
    def _extract_schedule(self, row_html: str) -> List[Dict[str, str]]:
        """
        Extract schedule information from course row.
        
        Args:
            row_html: HTML content of course row
            
        Returns:
            List of schedule entries
        """
        schedule = []
        
        # Pattern to find schedule entries
        schedule_pattern = r'<td[^>]*>([LMWJVS](?:-[LMWJVS])?:\d+(?:,\d+)?)</td>\s*<td[^>]*>(CLAS|AYU|LAB|TAL|TER|PRA|TES|SUP)</td>\s*<td[^>]*>([^<]+)</td>'
        
        matches = re.findall(schedule_pattern, row_html)
        
        for time, activity_type, room in matches:
            schedule.append({
                'time': time,
                'type': activity_type,
                'room': room.strip()
            })
        
        return schedule
    
    def scrape_sigla(self, sigla: str, delay: float = 2.0) -> Dict[str, Any]:
        """
        Scrape all courses for a specific sigla.
        
        Args:
            sigla: Course prefix to scrape
            delay: Delay between requests in seconds (to avoid rate limiting)
            
        Returns:
            Dictionary with scraping results
        """
        print(f"\n{'='*60}")
        print(f"Scraping courses for sigla: {sigla}")
        print(f"{'='*60}")
        
        url = self.build_search_url(sigla)
        print(f"URL: {url}")
        
        try:
            # Scrape with Firecrawl
            print("Fetching data from Firecrawl...")
            result = self.firecrawl.scrape(
                url,
                formats=["markdown", "html"],
                only_main_content=False,
                timeout=120000
            )
            
            # Parse the data
            print("Parsing course data...")
            
            # Handle both dictionary (older versions/raw) and object (newer SDK) responses
            if isinstance(result, dict):
                markdown = result.get('markdown', '')
                html = result.get('html', '')
            else:
                # Assume it's an object with attributes (Document object in newer SDKs)
                markdown = getattr(result, 'markdown', '')
                html = getattr(result, 'html', '')
            
            courses = self.parse_course_data(
                markdown,
                html
            )
            
            print(f"✓ Found {len(courses)} courses for {sigla}")
            
            # Add delay to avoid rate limiting
            time.sleep(delay)
            
            return {
                'sigla': sigla,
                'semester': self.semester,
                'scraped_at': datetime.now().isoformat(),
                'url': url,
                'course_count': len(courses),
                'courses': courses
            }
            
        except Exception as e:
            print(f"✗ Error scraping {sigla}: {e}")
            return {
                'sigla': sigla,
                'semester': self.semester,
                'scraped_at': datetime.now().isoformat(),
                'url': url,
                'error': str(e),
                'course_count': 0,
                'courses': []
            }
    
    def scrape_all(self, siglas: List[str] = None, delay: float = 2.0) -> Dict[str, Any]:
        """
        Scrape all engineering courses.
        
        Args:
            siglas: List of siglas to scrape. If None, scrapes all engineering siglas.
            delay: Delay between requests in seconds
            
        Returns:
            Dictionary with all scraping results
        """
        siglas = siglas or self.ENGINEERING_SIGLAS
        
        print(f"\n{'#'*60}")
        print(f"# Starting scraping process")
        print(f"# Semester: {self.semester}")
        print(f"# Siglas to scrape: {len(siglas)}")
        print(f"# {', '.join(siglas)}")
        print(f"{'#'*60}")
        
        results = {
            'metadata': {
                'semester': self.semester,
                'scraped_at': datetime.now().isoformat(),
                'total_siglas': len(siglas),
                'siglas': siglas
            },
            'data': {}
        }
        
        total_courses = 0
        successful_siglas = 0
        failed_siglas = []
        
        for i, sigla in enumerate(siglas, 1):
            print(f"\n[{i}/{len(siglas)}] Processing {sigla}...")
            
            sigla_result = self.scrape_sigla(sigla, delay)
            results['data'][sigla] = sigla_result
            
            if 'error' not in sigla_result:
                successful_siglas += 1
                total_courses += sigla_result['course_count']
            else:
                failed_siglas.append(sigla)
        
        # Update metadata with summary
        results['metadata']['summary'] = {
            'successful_siglas': successful_siglas,
            'failed_siglas': len(failed_siglas),
            'failed_sigla_list': failed_siglas,
            'total_courses_scraped': total_courses
        }
        
        # Save results
        self.save_results(results)
        
        # Print summary
        self.print_summary(results)
        
        return results
    
    def save_results(self, results: Dict[str, Any]):
        """
        Save scraping results to JSON file.
        
        Args:
            results: Scraping results dictionary
        """
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        filename = f"courses_{self.semester.replace('-', '_')}_{timestamp}.json"
        filepath = self.output_dir / filename
        
        with open(filepath, 'w', encoding='utf-8') as f:
            json.dump(results, f, indent=2, ensure_ascii=False)
        
        print(f"\n✓ Results saved to: {filepath}")
        
        # Also save a "latest" version
        latest_filepath = self.output_dir / f"courses_{self.semester.replace('-', '_')}_latest.json"
        with open(latest_filepath, 'w', encoding='utf-8') as f:
            json.dump(results, f, indent=2, ensure_ascii=False)
        
        print(f"✓ Latest results saved to: {latest_filepath}")
    
    def print_summary(self, results: Dict[str, Any]):
        """
        Print a summary of scraping results.
        
        Args:
            results: Scraping results dictionary
        """
        print(f"\n{'#'*60}")
        print(f"# SCRAPING SUMMARY")
        print(f"{'#'*60}")
        
        summary = results['metadata']['summary']
        
        print(f"\nSemester: {results['metadata']['semester']}")
        print(f"Total siglas processed: {results['metadata']['total_siglas']}")
        print(f"Successful: {summary['successful_siglas']}")
        print(f"Failed: {summary['failed_siglas']}")
        print(f"Total courses scraped: {summary['total_courses_scraped']}")
        
        if summary['failed_sigla_list']:
            print(f"\nFailed siglas: {', '.join(summary['failed_sigla_list'])}")
        
        print(f"\nCourses by sigla:")
        for sigla, data in results['data'].items():
            status = '✓' if 'error' not in data else '✗'
            count = data['course_count']
            print(f"  {status} {sigla}: {count} courses")
        
        print(f"\n{'#'*60}")


def main():
    """Main entry point for the script."""
    import argparse
    
    parser = argparse.ArgumentParser(
        description='Scrape engineering courses from buscacursos.uc.cl'
    )
    parser.add_argument(
        '--semester',
        default=os.getenv('SEMESTER', '2025-2'),
        help='Semester to scrape (e.g., 2025-2)'
    )
    parser.add_argument(
        '--siglas',
        nargs='+',
        help='Specific siglas to scrape (default: all engineering siglas)'
    )
    parser.add_argument(
        '--delay',
        type=float,
        default=2.0,
        help='Delay between requests in seconds (default: 2.0)'
    )
    parser.add_argument(
        '--api-key',
        help='Firecrawl API key (can also use FIRECRAWL_API_KEY env var)'
    )
    
    args = parser.parse_args()
    
    try:
        scraper = BuscaCursosScraper(
            api_key=args.api_key,
            semester=args.semester
        )
        
        scraper.scrape_all(
            siglas=args.siglas,
            delay=args.delay
        )
        
    except ValueError as e:
        print(f"\n✗ Error: {e}")
        print("\nTo use this script, you need a Firecrawl API key.")
        print("Get one at: https://firecrawl.dev/")
        print("\nThen either:")
        print("  1. Add FIRECRAWL_API_KEY to your .env file")
        print("  2. Set it as an environment variable: export FIRECRAWL_API_KEY=your-key")
        print("  3. Pass it as an argument: --api-key your-key")
        exit(1)
    except KeyboardInterrupt:
        print("\n\n✗ Scraping interrupted by user")
        exit(1)
    except Exception as e:
        print(f"\n✗ Unexpected error: {e}")
        import traceback
        traceback.print_exc()
        exit(1)


if __name__ == '__main__':
    main()
