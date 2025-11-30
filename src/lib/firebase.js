import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// TODO: Replace with your app's Firebase project configuration
// For now, we'll use placeholders to allow the app to build/run locally without crashing immediately,
// but auth/db features won't work until this is populated.
const firebaseConfig = {
    apiKey: "AIzaSyBwrH-gyqt5pwub5ZEmF6yO-YZl3L3A0GM",
    authDomain: "track-my-ride-1ade4.firebaseapp.com",
    projectId: "track-my-ride-1ade4",
    storageBucket: "track-my-ride-1ade4.firebasestorage.app",
    messagingSenderId: "547894932798",
    appId: "1:547894932798:web:18664af6bed6fe6de3686f",
    measurementId: "G-3NCC05M2G0"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
