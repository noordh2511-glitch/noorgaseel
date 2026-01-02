import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: 'AIzaSyDkGceuzIkL1TQTc_fom4dSXcs7rk6YYQk',
  authDomain: 'biath-gh.firebaseapp.com',
  projectId: 'biath-gh',
  storageBucket: 'biath-gh.firebasestorage.app',
  messagingSenderId: '342542173846',
  appId: '1:342542173846:web:ec933b87ab646cc0ea24b7',
  measurementId: 'G-VSYGCYF9KJ',
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
const db = getFirestore(app);

// Initialize Firebase Authentication
const auth = getAuth(app);

// Initialize Firebase Storage
const storage = getStorage(app);

// Export the services
export { app, db, auth, storage };

// Export default if needed
export default { app, db, auth, storage };
