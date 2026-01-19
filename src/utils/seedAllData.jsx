// utils/seedAllData.jsx
import { seedUsers } from './seedUsers';
import { ref, set } from 'firebase/database';
import { database } from '../services/firebaseConfig';

export const seedEvents = async () => {
  const events = [
    {
      id: "event001",
      name: "Lập trình ReactJS - Buổi 1",
      description: "Giới thiệu ReactJS và component",
      date: "2024-01-20",
      startTime: "08:00",
      endTime: "11:00",
      location: "Phòng A101",
      instructor: "Nguyễn Văn A",
      class: "CĐ22A",
      status: "active",
      qrCode: "event001_qr",
      createdAt: new Date().toISOString(),
      totalStudents: 45,
      attended: 38
    },
    {
      id: "event002",
      name: "Cơ sở dữ liệu - Buổi 3",
      description: "Thiết kế ERD và chuẩn hóa",
      date: "2024-01-22",
      startTime: "13:00",
      endTime: "16:00",
      location: "Phòng B202",
      instructor: "Trần Thị B",
      class: "CĐ22B",
      status: "upcoming",
      qrCode: "event002_qr",
      createdAt: new Date().toISOString(),
      totalStudents: 40,
      attended: 0
    }
  ];

  try {
    for (let event of events) {
      await set(ref(database, `events/${event.id}`), event);
      console.log(`✅ Đã tạo event: ${event.name}`);
    }
  } catch (error) {
    console.error("Lỗi seeding events:", error);
  }
};

export const seedAllData = async () => {
  console.log("🌱 Bắt đầu seeding toàn bộ dữ liệu...");
  
  try {
    await seedUsers();
    await seedEvents();
    
    console.log("🎉 Seeding toàn bộ dữ liệu hoàn tất!");
  } catch (error) {
    console.error("❌ Seeding thất bại:", error);
  }
};