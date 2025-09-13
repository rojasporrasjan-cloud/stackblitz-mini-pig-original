// lib/firebase/client.ts
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// (opcional) si usas Storage: import { getStorage } from "firebase/storage";
// lib/firebase/client.ts
import { GoogleAuthProvider } from 'firebase/auth';
export const googleProvider = new GoogleAuthProvider();


const firebaseConfig = {
  apiKey: "AIzaSyCtG3qqCfy8Qifs7T9gLgVYBQpQ6NDslsQ",
  authDomain: "yo-tengo-un-mini-pig-cr.firebaseapp.com",
  projectId: "yo-tengo-un-mini-pig-cr",
  storageBucket: "yo-tengo-un-mini-pig-cr.appspot.com",
  appId: "1:654578479657:web:a3892bf957cf8ea39fa238",
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
// export const storage = getStorage(app); // si lo necesitas

export default app;
