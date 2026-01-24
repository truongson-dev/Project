import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
    apiKey: "AIzaSyCUeNB_Y7MnlZ6Uq1MXUK2GYHdqlCIWjqA",
    authDomain: "eventpro-c13df.firebaseapp.com",
    projectId: "eventpro-c13df",
    storageBucket: "eventpro-c13df.firebasestorage.app",
    messagingSenderId: "55939650024",
    appId: "1:55939650024:web:7356e9086f2212098b545d",
    measurementId: "G-PTKTLMQ3VQ",
    databaseURL: "https://eventpro-c13df-default-rtdb.firebaseio.com"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const rtdb = getDatabase(app);
export const storage = getStorage(app);
export default app;

