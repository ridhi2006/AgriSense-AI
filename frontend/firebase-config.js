// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getFirestore, collection, addDoc, doc, setDoc, getDoc, getDocs, query, where, updateDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-analytics.js";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAv-mMsVS_OIBIcCU6xQ0eABwmY4aloOTg",
  authDomain: "b2b-platform-aead5.firebaseapp.com",
  projectId: "b2b-platform-aead5",
  storageBucket: "b2b-platform-aead5.firebasestorage.app",
  messagingSenderId: "1022659742591",
  appId: "1:1022659742591:web:d069f84cf0920005d6284a",
  measurementId: "G-TGYCWQ03LS"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const analytics = getAnalytics(app);

// Export for use in other files
export { auth, db, analytics, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, collection, addDoc, doc, setDoc, getDoc, getDocs, query, where, updateDoc };
