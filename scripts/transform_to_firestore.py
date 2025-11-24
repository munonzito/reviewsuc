#!/usr/bin/env python3
"""
Transform scraped BuscaCursos data to Firestore-compatible format.

This script converts the raw scraped course data into the format expected
by the ReviewsUC web application and uploads it to Firestore.

Expected Firestore Course schema:
{
  id: string (auto-generated)
  code: string (e.g., "IIC2233")
  name: string (e.g., "Programación Avanzada")
  department: string (e.g., "Computación")
  credits: number
  averageRating: number (0-5, default 0)
  totalReviews: number (default 0)
  professors: string[] (array of professor names)
  createdAt: Timestamp
  updatedAt: Timestamp
}
"""

import json
import sys
from pathlib import Path
from datetime import datetime
from typing import Dict, List, Any, Set
from collections import defaultdict

# Department mapping from sigla prefix
DEPARTMENT_MAP = {
    'IIC': 'Computación',
    'ICS': 'Ingeniería Industrial y de Sistemas',
    'IDI': 'Diseño',
    'IAC': 'Ingeniería y Gestión de la Construcción',
    'IBM': 'Biomédica',
    'ICC': 'Ingeniería y Gestión de la Construcción',
    'ICE': 'Ingeniería Estructural y Geotécnica',
    'ICH': 'Ingeniería Hidráulica y Ambiental',
    'ICM': 'Ingeniería Civil Mecánica',
    'ICT': 'Ingeniería de Transporte y Logística',
    'IDT': 'Diseño y Tecnología',
    'IEE': 'Ingeniería Eléctrica y Ciencia de la Computación',
    'IEG': 'Ingeniería Estructural y Geotécnica',
    'IEN': 'Energía',
    'IIQ': 'Ingeniería Química y Bioprocesos',
    'IMI': 'Ingeniería de Minería',
    'IMM': 'Ingeniería Mecánica y Metalúrgica',
    'IMT': 'Ingeniería Mecánica y Metalúrgica',
    'IND': 'Ingeniería Industrial y de Sistemas',
}


class CourseTransformer:
    """Transform scraped course data to Firestore format."""
    
    def __init__(self, scraped_data_path: str = None):
        """
        Initialize transformer.
        
        Args:
            scraped_data_path: Path to scraped JSON file. If None, uses latest.
        """
        self.scripts_dir = Path(__file__).parent
        self.data_dir = self.scripts_dir / 'data'
        
        if scraped_data_path:
            self.scraped_data_path = Path(scraped_data_path)
        else:
            # Find latest scraped data
            latest_file = self.data_dir / 'courses_2025_2_latest.json'
            if not latest_file.exists():
                raise FileNotFoundError(
                    f"No scraped data found at {latest_file}. "
                    "Please run scrape_courses.py first."
                )
            self.scraped_data_path = latest_file
    
    def load_scraped_data(self) -> Dict:
        """Load scraped course data from JSON file."""
        print(f"Loading scraped data from: {self.scraped_data_path}")
        
        with open(self.scraped_data_path, 'r', encoding='utf-8') as f:
            data = json.load(f)
        
        print(f"✓ Loaded data for {data['metadata']['total_siglas']} siglas")
        print(f"✓ Total courses scraped: {data['metadata']['summary']['total_courses_scraped']}")
        
        return data
    
    def extract_sigla_prefix(self, sigla: str) -> str:
        """
        Extract the alphabetic prefix from a course sigla.
        
        Args:
            sigla: Course code like "IIC2233" or "IIC2233-1"
            
        Returns:
            Alphabetic prefix like "IIC"
        """
        # Extract letters from the beginning
        prefix = ''
        for char in sigla:
            if char.isalpha():
                prefix += char
            else:
                break
        return prefix
    
    def group_courses_by_code(self, scraped_data: Dict) -> Dict[str, Dict]:
        """
        Group scraped courses by course code (combining sections).
        
        Multiple sections of the same course (e.g., IIC2233-1, IIC2233-2)
        should be combined into a single course with multiple professors.
        
        Args:
            scraped_data: Raw scraped data
            
        Returns:
            Dictionary mapping course codes to aggregated course data
        """
        courses_by_code = defaultdict(lambda: {
            'sections': [],
            'professors': set(),
            'credits': None,
            'name': None,
            'sigla_prefix': None,
        })
        
        total_sections = 0
        
        for sigla_prefix, sigla_data in scraped_data['data'].items():
            if 'error' in sigla_data:
                print(f"⚠ Skipping {sigla_prefix} due to scraping error")
                continue
            
            for course in sigla_data['courses']:
                code = course['sigla']
                
                # Add this section to the course
                courses_by_code[code]['sections'].append(course)
                courses_by_code[code]['sigla_prefix'] = self.extract_sigla_prefix(code)
                
                # Update course details (use first section as source of truth)
                if courses_by_code[code]['name'] is None:
                    courses_by_code[code]['name'] = course['name']
                    courses_by_code[code]['credits'] = course.get('credits')
                
                # Collect unique professors
                if course.get('professor'):
                    # Handle multiple professors in one string
                    profs = [p.strip() for p in course['professor'].split(',')]
                    for prof in profs:
                        if prof and prof != 'Dirección Docente':
                            courses_by_code[code]['professors'].add(prof)
                
                total_sections += 1
        
        print(f"\n✓ Grouped {total_sections} sections into {len(courses_by_code)} unique courses")
        
        return dict(courses_by_code)
    
    def transform_to_firestore_format(self, grouped_courses: Dict[str, Dict]) -> List[Dict]:
        """
        Transform grouped courses to Firestore format.
        
        Args:
            grouped_courses: Courses grouped by code
            
        Returns:
            List of courses in Firestore format
        """
        firestore_courses = []
        now = datetime.now().isoformat()
        
        for code, course_data in grouped_courses.items():
            sigla_prefix = course_data['sigla_prefix']
            department = DEPARTMENT_MAP.get(sigla_prefix, sigla_prefix)
            
            # Convert professor set to sorted list
            professors = sorted(list(course_data['professors']))
            
            firestore_course = {
                # Note: 'id' will be auto-generated by Firestore
                'code': code,
                'name': course_data['name'] or f"Curso {code}",
                'department': department,
                'credits': course_data['credits'] or 10,  # Default to 10 if missing
                'averageRating': 0,  # Will be calculated from reviews
                'totalReviews': 0,   # Will be updated as reviews are added
                'professors': professors,
                'createdAt': now,
                'updatedAt': now,
                # Additional metadata (not in Firestore schema but useful)
                '_metadata': {
                    'siglaPrefix': sigla_prefix,
                    'totalSections': len(course_data['sections']),
                    'scrapedAt': now,
                }
            }
            
            firestore_courses.append(firestore_course)
        
        return firestore_courses
    
    def save_firestore_json(self, courses: List[Dict], output_path: str = None):
        """
        Save transformed courses to JSON file.
        
        Args:
            courses: List of courses in Firestore format
            output_path: Output file path. If None, uses default.
        """
        if output_path is None:
            timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
            output_path = self.data_dir / f'firestore_courses_{timestamp}.json'
        else:
            output_path = Path(output_path)
        
        output_data = {
            'metadata': {
                'transformedAt': datetime.now().isoformat(),
                'totalCourses': len(courses),
                'format': 'firestore',
                'schema_version': '1.0'
            },
            'courses': courses
        }
        
        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(output_data, f, indent=2, ensure_ascii=False)
        
        print(f"\n✓ Saved Firestore-formatted data to: {output_path}")
        
        # Also save latest version
        latest_path = self.data_dir / 'firestore_courses_latest.json'
        with open(latest_path, 'w', encoding='utf-8') as f:
            json.dump(output_data, f, indent=2, ensure_ascii=False)
        
        print(f"✓ Latest version saved to: {latest_path}")
        
        return output_path
    
    def print_summary(self, courses: List[Dict]):
        """Print summary of transformed data."""
        print("\n" + "="*60)
        print("TRANSFORMATION SUMMARY")
        print("="*60)
        
        print(f"\nTotal courses: {len(courses)}")
        
        # Count by department
        dept_counts = defaultdict(int)
        for course in courses:
            dept_counts[course['department']] += 1
        
        print(f"\nCourses by department:")
        for dept, count in sorted(dept_counts.items(), key=lambda x: x[1], reverse=True):
            print(f"  {dept}: {count}")
        
        # Sample courses
        print(f"\nSample courses:")
        for course in courses[:5]:
            profs = ', '.join(course['professors'][:2])
            if len(course['professors']) > 2:
                profs += f" (+{len(course['professors'])-2} more)"
            print(f"  {course['code']} - {course['name']}")
            print(f"    Department: {course['department']}, Credits: {course['credits']}")
            print(f"    Professors: {profs}")
            print()
    
    def transform(self, save: bool = True) -> List[Dict]:
        """
        Main transformation pipeline.
        
        Args:
            save: Whether to save transformed data to file
            
        Returns:
            List of transformed courses
        """
        print("\n" + "#"*60)
        print("# BuscaCursos to Firestore Transformer")
        print("#"*60)
        
        # Load scraped data
        scraped_data = self.load_scraped_data()
        
        # Group by course code
        print("\nGrouping courses by code...")
        grouped_courses = self.group_courses_by_code(scraped_data)
        
        # Transform to Firestore format
        print("\nTransforming to Firestore format...")
        firestore_courses = self.transform_to_firestore_format(grouped_courses)
        
        # Print summary
        self.print_summary(firestore_courses)
        
        # Save to file
        if save:
            self.save_firestore_json(firestore_courses)
        
        print("\n" + "#"*60)
        print("# Transformation Complete!")
        print("#"*60)
        
        return firestore_courses


def main():
    """Main entry point."""
    import argparse
    
    parser = argparse.ArgumentParser(
        description='Transform scraped BuscaCursos data to Firestore format'
    )
    parser.add_argument(
        '--input',
        help='Path to scraped data JSON file (default: latest)'
    )
    parser.add_argument(
        '--output',
        help='Output path for transformed data (default: auto-generated)'
    )
    parser.add_argument(
        '--no-save',
        action='store_true',
        help='Do not save to file (just print summary)'
    )
    
    args = parser.parse_args()
    
    try:
        transformer = CourseTransformer(scraped_data_path=args.input)
        courses = transformer.transform(save=not args.no_save)
        
        print(f"\n✓ Successfully transformed {len(courses)} courses")
        print("\nNext steps:")
        print("  1. Review the output JSON file")
        print("  2. Use upload_to_firestore.py to upload to Firebase")
        
    except FileNotFoundError as e:
        print(f"\n✗ Error: {e}")
        print("\nPlease run scrape_courses.py first to generate course data.")
        sys.exit(1)
    except Exception as e:
        print(f"\n✗ Unexpected error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)


if __name__ == '__main__':
    main()
