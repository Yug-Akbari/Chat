import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyDtDIEGuf8DnIj0O_eXPhTjAJOJ6XOM8KU",
  authDomain: "projchating.firebaseapp.com",
  projectId: "projchating",
  storageBucket: "projchating.firebasestorage.app",
  messagingSenderId: "913155141247",
  appId: "1:913155141247:web:0f02c25abc96fdcbe1994a",
  measurementId: "G-KG5KTC8QD4"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const db = getFirestore(app);
export const auth = getAuth(app);

export default app;