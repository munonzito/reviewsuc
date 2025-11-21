import { firestoreDb } from '../lib/firebase'
import { FieldValue } from 'firebase-admin/firestore'

/**
 * Seed initial courses for the MVP
 * Run this once to populate the database with sample UC Engineering courses
 */
export async function seedCourses() {
  const courses = [
    {
      code: 'IIC2233',
      name: 'Programación Avanzada',
      department: 'Computación',
      credits: 10,
      professors: ['Hernán Valdivieso', 'Antonio Ossa', 'Iván Sipirán'],
      averageRating: 0,
      totalReviews: 0,
    },
    {
      code: 'ING1004',
      name: 'Introducción a la Economía',
      department: 'Economía',
      credits: 10,
      professors: ['Varios'],
      averageRating: 0,
      totalReviews: 0,
    },
    {
      code: 'MAT1630',
      name: 'Cálculo III',
      department: 'Matemáticas',
      credits: 10,
      professors: ['Varios'],
      averageRating: 0,
      totalReviews: 0,
    },
    {
      code: 'IIC2413',
      name: 'Bases de Datos',
      department: 'Computación',
      credits: 10,
      professors: ['Dorian Linzén', 'Valentina Poblete'],
      averageRating: 0,
      totalReviews: 0,
    },
    {
      code: 'IIC2143',
      name: 'Ingeniería de Software',
      department: 'Computación',
      credits: 10,
      professors: ['Jaime Navón', 'Hernán Astudillo'],
      averageRating: 0,
      totalReviews: 0,
    },
    {
      code: 'FIS1503',
      name: 'Física General III',
      department: 'Física',
      credits: 10,
      professors: ['Varios'],
      averageRating: 0,
      totalReviews: 0,
    },
    {
      code: 'ICS2613',
      name: 'Optimización',
      department: 'Matemáticas',
      credits: 10,
      professors: ['Marcos Kiwi', 'José Verschae'],
      averageRating: 0,
      totalReviews: 0,
    },
  ]

  const batch = firestoreDb.batch()
  const coursesRef = firestoreDb.collection('courses')

  for (const course of courses) {
    const docRef = coursesRef.doc() // Auto-generate ID
    batch.set(docRef, {
      ...course,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    })
  }

  await batch.commit()
  console.log(`✅ Seeded ${courses.length} courses successfully`)
}
