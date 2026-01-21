
import { initializeApp, getApps, FirebaseApp } from "firebase/app";
import { getFirestore, Firestore } from "firebase/firestore";
import { getAuth, Auth } from "firebase/auth";

/**
 * REGRAS DE SEGURANÇA DO FIRESTORE (Copie e cole no console do Firebase):
 * 
 * rules_version = '2';
 * service cloud.firestore {
 *   match /databases/{database}/documents {
 *     match /users/{userId}/tasks/{taskId} {
 *       allow read, write: if request.auth != null && request.auth.uid == userId;
 *     }
 *   }
 * }
 */

const firebaseConfig = {
  apiKey: "AIzaSyCA9x5KAGvo9hjqbJiM6505GnNFXD9fycE",
  authDomain: "omtarefas-1d89b.firebaseapp.com",
  projectId: "omtarefas-1d89b",
  storageBucket: "omtarefas-1d89b.firebasestorage.app",
  messagingSenderId: "95381763066",
  appId: "1:95381763066:web:90658010f34a61b1aeea43"
};

let app: FirebaseApp;
if (getApps().length === 0) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}

const db: Firestore = getFirestore(app);
const auth: Auth = getAuth(app);
const isConfigured = true;

export { db, auth, isConfigured };
