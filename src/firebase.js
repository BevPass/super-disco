import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAuth } from "firebase/auth";

// TODO: Replace the following with your app's Firebase project configuration
// See: https://firebase.google.com/docs/web/setup#config-object
const firebaseConfig = {
    apiKey: "AIzaSyCqR9o_Ja6VJaGPpF7hyhANEHdRekSgPSc",
    authDomain: "bevpass-cc305.firebaseapp.com",
    projectId: "bevpass-cc305",
    storageBucket: "bevpass-cc305.firebasestorage.app",
    messagingSenderId: "108671086710",
    appId: "1:108671086710:web:1234567890abcdef"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export services
export const db = getFirestore(app);
export const storage = getStorage(app);
export const auth = getAuth(app);
