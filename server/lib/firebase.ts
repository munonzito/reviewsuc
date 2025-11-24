import admin from "firebase-admin"
import { getAuth } from "firebase-admin/auth"
import { getFirestore } from "firebase-admin/firestore"

const config = useRuntimeConfig()

// Check if Firebase Admin is already initialized to avoid multiple initialization errors
let firebaseApp: admin.app.App

if (!admin.apps.length) {
  // Only initialize if no app exists
  firebaseApp = admin.initializeApp({
    credential: admin.credential.cert({
      projectId: config.googleServiceAccountProjectId,
      privateKey: config.googleServiceAccountPrivateKey?.replace(/\\n/g, "\n"),
      clientEmail: config.googleServiceAccountClientEmail,
    })
  })
} else {
  // Use the existing app
  firebaseApp = admin.apps[0] as admin.app.App
}

export const firestoreDb = getFirestore(firebaseApp)
firestoreDb.settings({ ignoreUndefinedProperties: true })

export const firebaseAuth = getAuth(firebaseApp)
