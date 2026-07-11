// Firebase client initialization for Bano Qabil AI
// Auth runs entirely on the client (Firebase Auth is designed for that).
import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyA_jcYCOsMERwMGaDSoj3uAuUfHQOuge0g",
  authDomain: "banoqabil-234f7.firebaseapp.com",
  projectId: "banoqabil-234f7",
  storageBucket: "banoqabil-234f7.firebasestorage.app",
  messagingSenderId: "806220864252",
  appId: "1:806220864252:web:6545781a1ac451ea069579",
  measurementId: "G-L96ELTN093",
};

// Avoid re-initializing on HMR.
let app: FirebaseApp;
if (getApps().length === 0) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}

export const auth: Auth = getAuth(app);
export { app };
