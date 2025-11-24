#!/usr/bin/env python3
"""
Complete pipeline: Scrape -> Transform -> Upload to Firestore.

This script runs the entire pipeline in one command:
1. Scrapes courses from buscacursos.uc.cl
2. Transforms to Firestore format
3. Uploads to Firebase

Usage:
    python run_pipeline.py                    # Run full pipeline
    python run_pipeline.py --dry-run          # Test without uploading
    python run_pipeline.py --siglas IIC ICS   # Scrape specific siglas only
    python run_pipeline.py --skip-scrape      # Use existing scraped data
"""

import sys
import argparse
from pathlib import Path

# Import our scripts
from scrape_courses import BuscaCursosScraper
from transform_to_firestore import CourseTransformer
from upload_to_firestore import FirestoreUploader


def main():
    """Run the complete pipeline."""
    parser = argparse.ArgumentParser(
        description='Complete pipeline: Scrape -> Transform -> Upload'
    )
    
    # Scraping options
    parser.add_argument(
        '--semester',
        default='2025-2',
        help='Semester to scrape (default: 2025-2)'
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
        help='Delay between scrape requests in seconds (default: 2.0)'
    )
    
    # Pipeline options
    parser.add_argument(
        '--skip-scrape',
        action='store_true',
        help='Skip scraping step, use existing data'
    )
    parser.add_argument(
        '--skip-transform',
        action='store_true',
        help='Skip transformation step, use existing transformed data'
    )
    parser.add_argument(
        '--skip-upload',
        action='store_true',
        help='Skip upload step (scrape and transform only)'
    )
    parser.add_argument(
        '--update-existing',
        action='store_true',
        help='Update existing courses in Firestore'
    )
    parser.add_argument(
        '--dry-run',
        action='store_true',
        help='Simulate upload without actually uploading'
    )
    
    args = parser.parse_args()
    
    print("\n" + "="*70)
    print(" BUSCACURSOS -> FIRESTORE PIPELINE")
    print("="*70)
    
    try:
        # Step 1: Scrape
        if not args.skip_scrape:
            print("\n" + "─"*70)
            print("STEP 1: SCRAPING COURSES FROM BUSCACURSOS.UC.CL")
            print("─"*70)
            
            scraper = BuscaCursosScraper(semester=args.semester)
            scrape_results = scraper.scrape_all(
                siglas=args.siglas,
                delay=args.delay
            )
            
            if scrape_results['metadata']['summary']['total_courses_scraped'] == 0:
                print("\n✗ No courses were scraped. Cannot continue.")
                sys.exit(1)
            
            print(f"\n✓ Step 1 Complete: Scraped {scrape_results['metadata']['summary']['total_courses_scraped']} courses")
        else:
            print("\n⊘ Step 1 Skipped: Using existing scraped data")
        
        # Step 2: Transform
        if not args.skip_transform:
            print("\n" + "─"*70)
            print("STEP 2: TRANSFORMING TO FIRESTORE FORMAT")
            print("─"*70)
            
            transformer = CourseTransformer()
            firestore_courses = transformer.transform(save=True)
            
            print(f"\n✓ Step 2 Complete: Transformed {len(firestore_courses)} courses")
        else:
            print("\n⊘ Step 2 Skipped: Using existing transformed data")
        
        # Step 3: Upload
        if not args.skip_upload:
            print("\n" + "─"*70)
            print("STEP 3: UPLOADING TO FIRESTORE")
            print("─"*70)
            
            uploader = FirestoreUploader(dry_run=args.dry_run)
            upload_stats = uploader.upload(
                update_existing=args.update_existing
            )
            
            if args.dry_run:
                print(f"\n⚠ Step 3 (Dry Run): Would upload {upload_stats['new']} new courses")
            else:
                print(f"\n✓ Step 3 Complete: Uploaded {upload_stats['new']} new courses")
                if upload_stats['updated'] > 0:
                    print(f"  Updated {upload_stats['updated']} existing courses")
        else:
            print("\n⊘ Step 3 Skipped: No upload to Firestore")
        
        # Final summary
        print("\n" + "="*70)
        print(" PIPELINE COMPLETE! 🎉")
        print("="*70)
        
        if not args.skip_upload and not args.dry_run:
            print("\nYour courses are now available in:")
            print("  • Web app: http://localhost:3000/cursos")
            print("  • Firebase Console: https://console.firebase.google.com/")
        elif args.dry_run:
            print("\nThis was a DRY RUN. To actually upload, run without --dry-run")
        
        print("\nData files saved in: scripts/data/")
        print("  • courses_2025_2_latest.json (scraped)")
        print("  • firestore_courses_latest.json (transformed)")
        
    except ValueError as e:
        print(f"\n✗ Configuration Error: {e}")
        print("\nMake sure:")
        print("  1. FIRECRAWL_API_KEY is set in .env")
        print("  2. Firebase credentials are configured in .env")
        sys.exit(1)
    except FileNotFoundError as e:
        print(f"\n✗ File Error: {e}")
        sys.exit(1)
    except Exception as e:
        print(f"\n✗ Unexpected Error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)


if __name__ == '__main__':
    main()
