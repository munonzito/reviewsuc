import { firebaseAuth, firestoreDb } from '../../lib/firebase'
import { FieldValue } from 'firebase-admin/firestore'

export default defineEventHandler(async (event) => {
  try {
    const { email, password, name } = await readBody(event)

    // Validate UC email
    if (!email || !email.toLowerCase().endsWith('@uc.cl')) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Solo se permiten correos institucionales @uc.cl'
      })
    }

    // Validate password
    if (!password || password.length < 6) {
      throw createError({
        statusCode: 400,
        statusMessage: 'La contraseña debe tener al menos 6 caracteres'
      })
    }

    // Create user in Firebase Auth
    const userRecord = await firebaseAuth.createUser({
      email: email.toLowerCase(),
      password,
      displayName: name || undefined
    })

    // Create user document in Firestore
    await firestoreDb.collection('users').doc(userRecord.uid).set({
      uid: userRecord.uid,
      email: email.toLowerCase(),
      name: name || null,
      degree: null,
      hasCompletedProfile: false,
      reviewsWritten: 0,
      createdAt: FieldValue.serverTimestamp(),
      lastActiveAt: FieldValue.serverTimestamp()
    })

    return {
      success: true,
      message: 'Usuario creado exitosamente',
      uid: userRecord.uid
    }
  } catch (error: any) {
    console.error('Error in register:', error)
    
    if (error.code === 'auth/email-already-exists') {
      throw createError({
        statusCode: 400,
        statusMessage: 'Este correo ya está registrado'
      })
    }
    
    if (error.statusCode) {
      throw error
    }

    throw createError({
      statusCode: 500,
      statusMessage: 'Error al crear el usuario'
    })
  }
})
