import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// TODO: Replace with your Firebase config
// Get this from Firebase Console > Project Settings > General > Your apps
const firebaseConfig = {
  apiKey: "AIzaSyCxEzh8UdR1ei_9GDUZQNzdr-QCthaTVnM",
  authDomain: "liteblog-a305d.firebaseapp.com",
  projectId: "liteblog-a305d",
  storageBucket: "liteblog-a305d.firebasestorage.app",
  messagingSenderId: "66094035752",
  appId: "1:66094035752:web:de8a5d3ff1599f3ff2161d"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;

