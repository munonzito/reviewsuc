#!/usr/bin/env python3
"""
Upload transformed course data to Firestore.

This script uploads the Firestore-formatted course data to your Firebase project.
It uses the Firebase Admin SDK with the credentials from your .env file.

Usage:
    python upload_to_firestore.py
    python upload_to_firestore.py --input data/firestore_courses_latest.json
    python upload_to_firestore.py --dry-run  # Test without uploading
"""

import json
import sys
from pathlib import Path
from datetime import datetime
from typing import Dict, List, Any
import os

try:
    import firebase_admin
    from firebase_admin import credentials, firestore
    from dotenv import load_dotenv
except ImportError as e:
    print(f"Error: Missing required package: {e}")
    print("\nPlease install Firebase Admin SDK:")
    print("  pip install firebase-admin")
    exit(1)

# Load environment variables
env_path = Path(__file__).parent.parent / '.env'
load_dotenv(env_path)


class FirestoreUploader:
    """Upload courses to Firestore."""
    
    def __init__(self, dry_run: bool = False):
        """
        Initialize Firestore uploader.
        
        Args:
            dry_run: If True, don't actually upload to Firestore
        """
        self.dry_run = dry_run
        self.scripts_dir = Path(__file__).parent
        self.data_dir = self.scripts_dir / 'data'
        
        if not dry_run:
            self._initialize_firebase()
        else:
            print("⚠ DRY RUN MODE - No data will be uploaded")
    
    def _initialize_firebase(self):
        """Initialize Firebase Admin SDK."""
        print("Initializing Firebase...")
        
        # Get credentials from environment
        project_id = os.getenv('GOOGLE_SERVICE_ACCOUNT_PROJECT_ID')
        private_key = os.getenv('GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY')
        client_email = os.getenv('GOOGLE_SERVICE_ACCOUNT_CLIENT_EMAIL')
        
        if not all([project_id, private_key, client_email]):
            raise ValueError(
                "Missing Firebase credentials in .env file. "
                "Required: GOOGLE_SERVICE_ACCOUNT_PROJECT_ID, "
                "GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY, "
                "GOOGLE_SERVICE_ACCOUNT_CLIENT_EMAIL"
            )
        
        # Clean up private key (handle newlines)
        if isinstance(private_key, str):
            private_key = private_key.replace('\\n', '\n')
        
        # Create credentials
        cred_dict = {
            "type": "service_account",
            "project_id": project_id,
            "private_key": private_key,
            "client_email": client_email,
            "token_uri": "https://oauth2.googleapis.com/token",
        }
        
        cred = credentials.Certificate(cred_dict)
        
        # Initialize app if not already initialized
        try:
            firebase_admin.initialize_app(cred)
        except ValueError:
            # App already initialized
            pass
        
        self.db = firestore.client()
        print(f"✓ Connected to Firebase project: {project_id}")
    
    def load_transformed_data(self, input_path: str = None) -> List[Dict]:
        """
        Load transformed course data from JSON.
        
        Args:
            input_path: Path to transformed JSON file. If None, uses latest.
            
        Returns:
            List of courses in Firestore format
        """
        if input_path:
            file_path = Path(input_path)
        else:
            file_path = self.data_dir / 'firestore_courses_latest.json'
        
        if not file_path.exists():
            raise FileNotFoundError(
                f"Transformed data not found at {file_path}. "
                "Please run transform_to_firestore.py first."
            )
        
        print(f"\nLoading transformed data from: {file_path}")
        
        with open(file_path, 'r', encoding='utf-8') as f:
            data = json.load(f)
        
        courses = data['courses']
        print(f"✓ Loaded {len(courses)} courses")
        
        return courses
    
    def check_existing_courses(self) -> Dict[str, str]:
        """
        Check which courses already exist in Firestore.
        
        Returns:
            Dictionary mapping course codes to Firestore document IDs
        """
        if self.dry_run:
            return {}
        
        print("\nChecking existing courses in Firestore...")
        
        existing = {}
        courses_ref = self.db.collection('courses')
        
        # Get all existing courses
        docs = courses_ref.get()
        
        for doc in docs:
            data = doc.to_dict()
            if 'code' in data:
                existing[data['code']] = doc.id
        
        print(f"✓ Found {len(existing)} existing courses")
        
        return existing
    
    def upload_courses(
        self,
        courses: List[Dict],
        update_existing: bool = False,
        batch_size: int = 500
    ) -> Dict[str, Any]:
        """
        Upload courses to Firestore.
        
        Args:
            courses: List of courses to upload
            update_existing: If True, update existing courses. If False, skip them.
            batch_size: Number of courses to upload per batch (max 500)
            
        Returns:
            Statistics about the upload
        """
        print("\n" + "="*60)
        print("UPLOADING TO FIRESTORE")
        print("="*60)
        
        # Check existing courses
        existing_courses = self.check_existing_courses()
        
        stats = {
            'total': len(courses),
            'new': 0,
            'updated': 0,
            'skipped': 0,
            'errors': 0
        }
        
        if self.dry_run:
            print("\n⚠ DRY RUN - Simulating upload...")
            for course in courses:
                code = course['code']
                if code in existing_courses:
                    if update_existing:
                        stats['updated'] += 1
                        print(f"  [UPDATE] {code} - {course['name']}")
                    else:
                        stats['skipped'] += 1
                        print(f"  [SKIP] {code} - {course['name']} (already exists)")
                else:
                    stats['new'] += 1
                    print(f"  [NEW] {code} - {course['name']}")
        else:
            # Real upload
            batch = self.db.batch()
            batch_count = 0
            
            for i, course in enumerate(courses, 1):
                code = course['code']
                
                # Remove metadata before uploading
                course_data = {k: v for k, v in course.items() if not k.startswith('_')}
                
                # Convert ISO timestamps to Firestore timestamps
                if 'createdAt' in course_data:
                    course_data['createdAt'] = firestore.SERVER_TIMESTAMP
                if 'updatedAt' in course_data:
                    course_data['updatedAt'] = firestore.SERVER_TIMESTAMP
                
                if code in existing_courses:
                    if update_existing:
                        # Update existing course
                        doc_ref = self.db.collection('courses').document(existing_courses[code])
                        batch.update(doc_ref, course_data)
                        stats['updated'] += 1
                        print(f"  [{i}/{len(courses)}] UPDATE: {code} - {course['name']}")
                    else:
                        # Skip existing course
                        stats['skipped'] += 1
                        print(f"  [{i}/{len(courses)}] SKIP: {code} - {course['name']}")
                        continue
                else:
                    # Add new course
                    doc_ref = self.db.collection('courses').document()
                    batch.set(doc_ref, course_data)
                    stats['new'] += 1
                    print(f"  [{i}/{len(courses)}] NEW: {code} - {course['name']}")
                
                batch_count += 1
                
                # Commit batch when it reaches batch_size
                if batch_count >= batch_size:
                    try:
                        batch.commit()
                        print(f"    ✓ Committed batch of {batch_count} operations")
                        batch = self.db.batch()
                        batch_count = 0
                    except Exception as e:
                        print(f"    ✗ Error committing batch: {e}")
                        stats['errors'] += batch_count
                        batch = self.db.batch()
                        batch_count = 0
            
            # Commit remaining batch
            if batch_count > 0:
                try:
                    batch.commit()
                    print(f"    ✓ Committed final batch of {batch_count} operations")
                except Exception as e:
                    print(f"    ✗ Error committing final batch: {e}")
                    stats['errors'] += batch_count
        
        return stats
    
    def print_summary(self, stats: Dict[str, Any]):
        """Print upload summary."""
        print("\n" + "="*60)
        print("UPLOAD SUMMARY")
        print("="*60)
        
        print(f"\nTotal courses processed: {stats['total']}")
        print(f"  ✓ New courses added: {stats['new']}")
        print(f"  ↻ Existing courses updated: {stats['updated']}")
        print(f"  ⊘ Courses skipped: {stats['skipped']}")
        print(f"  ✗ Errors: {stats['errors']}")
        
        if self.dry_run:
            print("\n⚠ This was a DRY RUN - no actual changes were made")
            print("  Run without --dry-run to perform the actual upload")
    
    def upload(
        self,
        input_path: str = None,
        update_existing: bool = False
    ) -> Dict[str, Any]:
        """
        Main upload pipeline.
        
        Args:
            input_path: Path to transformed JSON file
            update_existing: Whether to update existing courses
            
        Returns:
            Upload statistics
        """
        print("\n" + "#"*60)
        print("# Firestore Course Uploader")
        print("#"*60)
        
        # Load transformed data
        courses = self.load_transformed_data(input_path)
        
        # Upload to Firestore
        stats = self.upload_courses(courses, update_existing=update_existing)
        
        # Print summary
        self.print_summary(stats)
        
        print("\n" + "#"*60)
        print("# Upload Complete!")
        print("#"*60)
        
        return stats


def main():
    """Main entry point."""
    import argparse
    
    parser = argparse.ArgumentParser(
        description='Upload transformed courses to Firestore'
    )
    parser.add_argument(
        '--input',
        help='Path to transformed JSON file (default: latest)'
    )
    parser.add_argument(
        '--update-existing',
        action='store_true',
        help='Update existing courses (default: skip them)'
    )
    parser.add_argument(
        '--dry-run',
        action='store_true',
        help='Simulate upload without actually uploading'
    )
    
    args = parser.parse_args()
    
    try:
        uploader = FirestoreUploader(dry_run=args.dry_run)
        stats = uploader.upload(
            input_path=args.input,
            update_existing=args.update_existing
        )
        
        if not args.dry_run:
            print(f"\n✓ Successfully uploaded {stats['new']} new courses")
            if stats['updated'] > 0:
                print(f"✓ Updated {stats['updated']} existing courses")
            
            print("\nYou can now view the courses in your app!")
            print("  - Web app: http://localhost:3000/cursos")
            print("  - Firebase Console: https://console.firebase.google.com/")
        
    except FileNotFoundError as e:
        print(f"\n✗ Error: {e}")
        print("\nPlease run transform_to_firestore.py first.")
        sys.exit(1)
    except ValueError as e:
        print(f"\n✗ Configuration Error: {e}")
        print("\nMake sure Firebase credentials are properly set in .env file")
        sys.exit(1)
    except Exception as e:
        print(f"\n✗ Unexpected error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)


if __name__ == '__main__':
    main()
