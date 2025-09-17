// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth"; // Add this import

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyB11xH01Akd4nNAeIXsC2whrdcgIJydER4",
  authDomain: "shohojai.firebaseapp.com",
  projectId: "shohojai",
  storageBucket: "shohojai.firebasestorage.app",
  messagingSenderId: "970645996637",
  appId: "1:970645996637:web:8f4f403f0564f047abf9b4",
  measurementId: "G-C22GRRB6NQ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
//const analytics = getAnalytics(app);

// Initialize Firebase Authentication and get a reference to the service
const auth = getAuth(app);

// Export the auth object
export { auth, app };
