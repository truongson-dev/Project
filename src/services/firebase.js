import { initializeApp } from "firebase/app";
import {
    getFirestore,
    collection,
    addDoc,
    getDocs,
    updateDoc,
    deleteDoc,
    doc,
    query,
    where,
    orderBy,
    Timestamp,
    getDoc
} from "firebase/firestore";
import {
    getAuth,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from "firebase/auth";

// Cấu hình Firebase (Bạn cần thay thế bằng thông tin từ Firebase Console của mình)
// Đi tới: Project Settings -> General -> Your apps -> Firebase SDK snippet -> Config
const firebaseConfig = {
    apiKey: "AIzaSyBYG-szwmp4Khj-RZNFqa1MMdhzuNoHReM",
    authDomain: "react-api-bed5c.firebaseapp.com",
    projectId: "react-api-bed5c",
    storageBucket: "react-api-bed5c.firebasestorage.app",
    messagingSenderId: "226970288382",
    appId: "1:226970288382:web:1ede98c5fe3189b3de65af",
    measurementId: "G-H1854WCN52"
};

// Khởi tạo Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

// Các dịch vụ xử lý dữ liệu từ Firebase
export const firebaseService = {
    // --- QUẢN LÝ TÀI KHOẢN (AUTH) ---

    // Đăng nhập
    login: async (email, password) => {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Lấy thêm thông tin user từ Firestore (như role, studentId, ...)
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists()) {
            return { ...userDoc.data(), id: user.uid };
        }
        return user;
    },

    // Đăng xuất
    logout: async () => {
        return await signOut(auth);
    },

    // --- QUẢN LÝ SỰ KIỆN (EVENTS) ---

    // Lấy danh sách tất cả sự kiện
    getEvents: async () => {
        const querySnapshot = await getDocs(collection(db, "events"));
        return querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    },

    // Tạo sự kiện mới
    createEvent: async (eventData) => {
        return await addDoc(collection(db, "events"), {
            ...eventData,
            createdAt: Timestamp.now(),
            status: 'upcoming'
        });
    },

    // Cập nhật sự kiện
    updateEvent: async (id, updatedData) => {
        const eventRef = doc(db, "events", id);
        return await updateDoc(eventRef, updatedData);
    },

    // Xóa sự kiện
    deleteEvent: async (id) => {
        const eventRef = doc(db, "events", id);
        return await deleteDoc(eventRef);
    },

    // Lấy thông tin người dùng theo ID
    getUser: async (userId) => {
        const userDoc = await getDoc(doc(db, "users", userId));
        if (userDoc.exists()) {
            return { id: userDoc.id, ...userDoc.data() };
        }
        return null;
    },

    // --- QUẢN LÝ ĐIỂM DANH (ATTENDANCE) ---

    // Điểm danh (Check-in)
    checkIn: async (studentId, eventId) => {
        return await addDoc(collection(db, "attendance"), {
            studentId,
            eventId,
            checkIn: Timestamp.now(),
            status: "on-time",
            type: "check-in"
        });
    },

    // Lấy lịch sử điểm danh
    getAttendance: async () => {
        const querySnapshot = await getDocs(collection(db, "attendance"));
        return querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    },

    // Lấy lịch sử điểm danh của một sinh viên cụ thể
    getStudentAttendance: async (studentId) => {
        const q = query(collection(db, "attendance"), where("studentId", "==", studentId));
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    },

    // --- QUẢN LÝ ĐƠN XIN NGHỈ (LEAVE REQUESTS) ---

    // Gửi đơn xin nghỉ
    submitLeaveRequest: async (request) => {
        return await addDoc(collection(db, "leave_requests"), {
            ...request,
            status: "pending",
            createdAt: Timestamp.now()
        });
    },

    // Lấy danh sách đơn xin nghỉ
    getLeaveRequests: async () => {
        const querySnapshot = await getDocs(collection(db, "leave_requests"));
        return querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    }
};
