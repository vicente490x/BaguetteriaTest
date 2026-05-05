// src/firebase.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyBbpUS3XtzaASMUgEk_NId4HdotP8MemdQ",
  authDomain: "shift-manager-4b155.firebaseapp.com",
  projectId: "shift-manager-4b155",
  storageBucket: "shift-manager-4b155.firebasestorage.app",
  messagingSenderId: "675620239512",
  appId: "1:675620239512:web:61aee9551090f90a7ff8ed",
  measurementId: "G-GRBTY1NPW0"
};

const app = initializeApp(firebaseConfig);

// Firestore
export const db = getFirestore(app);

// Authentication
export const auth = getAuth(app);

// Analytics (opzionale)
let analytics;
try {
  // getAnalytics può fallire in ambienti non-browser (es. test/server)
  analytics = getAnalytics(app);
} catch (e) {
  // non bloccare l'app se analytics non è disponibile
  // eslint-disable-next-line no-console
  console.warn("Firebase analytics non inizializzato:", e.message);
}

export { analytics };





