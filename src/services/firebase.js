import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, getDocs, updateDoc, deleteDoc, doc, query, where, Timestamp } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Firebase Configuration (User should fill their own credentials)
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_AUTH_DOMAIN",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_STORAGE_BUCKET",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

// Data Services using Firebase
export const firebaseService = {
    // Events
    getEvents: async () => {
        const querySnapshot = await getDocs(collection(db, "events"));
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    },

    registerEvent: async (studentId, eventId) => {
        return await addDoc(collection(db, "registrations"), {
            studentId,
            eventId,
            registeredAt: Timestamp.now()
        });
    },

    // Attendance (Check-in / Check-out)
    checkIn: async (studentId, eventId) => {
        return await addDoc(collection(db, "attendance"), {
            studentId,
            eventId,
            checkIn: Timestamp.now(),
            status: "present",
            type: "check-in"
        });
    },

    checkOut: async (attendanceId) => {
        const attRef = doc(db, "attendance", attendanceId);
        return await updateDoc(attRef, {
            checkOut: Timestamp.now(),
            type: "complete"
        });
    },

    // Leave Requests
    submitLeave: async (request) => {
        return await addDoc(collection(db, "leave_requests"), {
            ...request,
            status: "pending",
            createdAt: Timestamp.now()
        });
    }
};
