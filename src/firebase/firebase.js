import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDHCTIhzmPqupPLXyWGmixvonjBIpDj-nk",
  authDomain: "entrepreneurapp-ec7da.firebaseapp.com",
  projectId: "entrepreneurapp-ec7da",
  storageBucket: "entrepreneurapp-ec7da.appspot.com", // 🔄 Fixed domain from .app → .appspot.com
  messagingSenderId: "400474194808",
  appId: "1:400474194808:web:fe12b90d6abdf46912be8d",
  measurementId: "G-J6KD1WEY58"
};

// Initialize Firebase (Check if already initialized to avoid re-initialization)
let app;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp(); // Use the default app if already initialized
}

// Initialize Firebase services
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
