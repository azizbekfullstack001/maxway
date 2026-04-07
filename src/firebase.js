import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyBQs8PoeaMgHOI6ivgtqkKUbDTbcZXX1Ps",
  authDomain: "my-app-2dd96.firebaseapp.com",
  projectId: "my-app-2dd96",
  storageBucket: "my-app-2dd96.appspot.com",
  messagingSenderId: "592591064649",
  appId: "1:592591064649:web:e7944cf7ef8e02b00c7998"
};

const app = initializeApp(firebaseConfig);

// 🔥 ENG MUHIM QATORLAR
export const db = getFirestore(app);
export const storage = getStorage(app);