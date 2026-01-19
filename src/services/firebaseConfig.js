// services/firebaseConfig.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";
import { getStorage } from "firebase/storage"; // Thêm nếu cần lưu file

// Cấu hình Firebase - nên dùng biến môi trường
const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "your-api-key",
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "your-auth-domain",
    databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL || "your-database-url",
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "your-project-id",
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "your-storage-bucket",
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "your-messaging-sender-id",
    appId: import.meta.env.VITE_FIREBASE_APP_ID || "your-app-id",
    measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "your-measurement-id"
};

// Khởi tạo Firebase
const app = initializeApp(firebaseConfig);

// Khởi tạo services
const auth = getAuth(app);
const database = getDatabase(app);
const storage = getStorage(app); // Thêm nếu cần

// Export các services
export { auth, database, storage };
export default app;