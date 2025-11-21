import admin from "firebase-admin"
import { getAuth } from "firebase-admin/auth"
import { getFirestore } from "firebase-admin/firestore"

const config = useRuntimeConfig()

const firebaseApp = admin.initializeApp({
  credential: admin.credential.cert({
    projectId: config.googleServiceAccountProjectId,
    privateKey: config.googleServiceAccountPrivateKey?.replace(/\\n/g, "\n"),
    clientEmail: config.googleServiceAccountClientEmail,
  })
})

export const firestoreDb = getFirestore(firebaseApp)
firestoreDb.settings({ ignoreUndefinedProperties: true })

export const firebaseAuth = getAuth(firebaseApp)
