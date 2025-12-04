// Import the functions you need from the SDKs you need
import { initializeApp, getApps } from "firebase/app";
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import AsyncStorage from '@react-native-async-storage/async-storage';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDnmudC2SKmYHbqrq6QgSrLeTTGYhUDHdI",
  authDomain: "anbur-3f960.firebaseapp.com",
  projectId: "anbur-3f960",
  storageBucket: "anbur-3f960.firebasestorage.app",
  messagingSenderId: "561356061889",
  appId: "1:561356061889:web:cef389a2f4e305a6b42840",
  measurementId: "G-Z0X97FS597"
};

// Initialize Firebase App
let app;
if (getApps().length === 0) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}

// Initialize Auth com AsyncStorage para persistência
let auth = null;
try {
  // initializeAuth can throw on some native/runtime combinations — guard it
  if (typeof initializeAuth === 'function') {
    try {
      auth = initializeAuth(app, {
        persistence: getReactNativePersistence(AsyncStorage),
      });
    } catch (e) {
      // Keep app running even if auth initialization fails
      // log for diagnostics
      // eslint-disable-next-line no-console
      console.warn('[firebase] initializeAuth falhou:', e && e.message ? e.message : e);
    }
  }
} catch (e) {
  // eslint-disable-next-line no-console
  console.warn('[firebase] erro ao configurar auth:', e && e.message ? e.message : e);
}

export { auth };
export default app;

// Initialize and export Firestore
let db = null;
try {
  db = getFirestore(app);
} catch (e) {
  // eslint-disable-next-line no-console
  console.warn('[firebase] getFirestore falhou:', e && e.message ? e.message : e);
}

export { db };