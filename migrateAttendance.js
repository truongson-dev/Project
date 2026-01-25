import { initializeApp } from "firebase/app";
import { getDatabase, ref, get, update } from "firebase/database";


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
const db = getDatabase(app);

const fixes = {
  "users/pkn0c1mRb5XHWrC1DLWb1EGkRhQ2": {
    uid: "pkn0c1mRb5XHWrC1DLWb1EGkRhQ2",
    studentId: "SV002",
    name: "SV 2",
    role: "student",
    classId: "class01",
    email: "sv2@test.com"
  },
  "users/uQSNgGA3R4ObIVY9NXn7FBMisoW2": {
    uid: "uQSNgGA3R4ObIVY9NXn7FBMisoW2",
    studentId: "SV005",
    name: "SV 5",
    role: "student",
    classId: "class01",
    email: "sv5@test.com"
  }
};

await update(ref(db), fixes);
console.log("Đã sửa xong users");
process.exit();
