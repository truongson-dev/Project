import { db } from './src/services/firebase.js';
import { doc, setDoc, collection, addDoc } from 'firebase/firestore';

// Hướng dẫn: Chạy hàm này để khởi tạo dữ liệu cho Project Firebase mới của bạn
// Bạn có thể tạm thời gọi hàm này trong App.jsx hoặc một trang nào đó rồi xóa đi
export const initializeProjectData = async () => {
    try {
        console.log("Đang khởi tạo dữ liệu...");

        // 1. Tạo danh sách User mẫu (Thay UID bằng UID thật của bạn trong Firebase Auth)
        // Bạn lấy UID ở tab Authentication trong Firebase Console
        const demoUsers = [
            {
                uid: "INSERT_YOUR_STUDENT_UID_HERE",
                data: {
                    name: "Nguyễn Minh Tuấn",
                    email: "student@test.com",
                    role: "student",
                    studentId: "SV001",
                    class: "CNTT K66",
                    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Tuan",
                    attendanceScore: 95
                }
            },
            {
                uid: "INSERT_YOUR_ADMIN_UID_HERE",
                data: {
                    name: "GV. Trần Thị B",
                    email: "admin@test.com",
                    role: "admin",
                    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=GVB"
                }
            }
        ];

        for (const user of demoUsers) {
            if (user.uid !== "INSERT_YOUR_STUDENT_UID_HERE") {
                await setDoc(doc(db, "users", user.uid), user.data);
                console.log(`Đã tạo user: ${user.data.name}`);
            }
        }

        // 2. Tạo một vài sự kiện mẫu
        const eventsRef = collection(db, "events");
        const demoEvents = [
            {
                title: "Hội thảo AI & Future",
                location: "Hội trường A1",
                startTime: new Date("2026-01-20T08:00:00"),
                endTime: new Date("2026-01-20T11:00:00"),
                type: "mandatory",
                organizer: "Khoa CNTT",
                status: "upcoming",
                description: "Tìm hiểu về tương lai của AI trong lập trình."
            }
        ];

        for (const ev of demoEvents) {
            await addDoc(eventsRef, ev);
            console.log(`Đã tạo sự kiện: ${ev.title}`);
        }

        alert("Khởi tạo dữ liệu thành công! Hãy xóa UID mẫu và nhập UID thật của bạn.");
    } catch (error) {
        console.error("Lỗi khởi tạo:", error);
        alert("Có lỗi xảy ra, kiểm tra console.");
    }
};
