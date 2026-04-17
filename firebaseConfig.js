import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAUQPmR7wqZVs_IAUgcRKrSE6JmYvntGwM",
  authDomain: "lab6-391c2.firebaseapp.com",
  projectId: "lab6-391c2",
  storageBucket: "lab6-391c2.firebasestorage.app",
  messagingSenderId: "1089809159324",
  appId: "1:1089809159324:web:34c31c41ec12c899374959",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
