// seedUsers.jsx
import { createUserWithEmailAndPassword } from "firebase/auth";
import { getDatabase, ref, set } from "firebase/database";
import { auth, database } from "../services/firebaseConfig"; // Import từ đúng đường dẫn

// Danh sách sinh viên demo - có thể mở rộng
const demoUsers = [
  {
    name: "Sinh viên Demo 1",
    email: "student1@dnc.edu.vn",
    role: "student",
    studentId: "SV001",
    class: "CĐ22A",
    faculty: "Công nghệ thông tin",
    createdAt: new Date().toISOString()
  },
  {
    name: "Sinh viên Demo 2", 
    email: "student2@dnc.edu.vn",
    role: "student",
    studentId: "SV002",
    class: "CĐ22B",
    faculty: "Kế toán",
    createdAt: new Date().toISOString()
  },
  {
    name: "Giảng viên Quản trị",
    email: "admin@dnc.edu.vn",
    role: "admin",
    faculty: "Phòng đào tạo",
    createdAt: new Date().toISOString()
  },
  {
    name: "Sinh viên Demo 3",
    email: "student3@dnc.edu.vn",
    role: "student",
    studentId: "SV003",
    class: "CĐ22A",
    faculty: "Công nghệ thông tin",
    createdAt: new Date().toISOString()
  },
  {
    name: "Sinh viên Demo 4",
    email: "student4@dnc.edu.vn",
    role: "student",
    studentId: "SV004",
    class: "CĐ22C",
    faculty: "Quản trị kinh doanh",
    createdAt: new Date().toISOString()
  }
];

export const seedUsers = async () => {
  const defaultPassword = "123456"; // Mật khẩu mặc định
  
  console.log("🚀 Bắt đầu seeding dữ liệu users...");

  try {
    for (let user of demoUsers) {
      try {
        // Tạo user trong Firebase Authentication
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          user.email,
          defaultPassword
        );

        const uid = userCredential.user.uid;
        
        // Tạo user data object (loại bỏ email vì đã có trong auth)
        const userData = {
          uid: uid,
          displayName: user.name,
          role: user.role,
          studentId: user.studentId || null,
          class: user.class || null,
          faculty: user.faculty || null,
          createdAt: user.createdAt,
          updatedAt: new Date().toISOString()
        };

        // Lưu thông tin bổ sung vào Realtime Database
        await set(ref(database, `users/${uid}`), userData);

        console.log(`✅ Đã tạo: ${user.email} (${user.role}) - ID: ${uid}`);
        
        // Thêm delay nhỏ để tránh rate limiting
        await new Promise(resolve => setTimeout(resolve, 300));
        
      } catch (error) {
        // Xử lý lỗi nếu user đã tồn tại
        if (error.code === 'auth/email-already-in-use') {
          console.log(`⚠️  User ${user.email} đã tồn tại, bỏ qua...`);
        } else {
          console.error(`❌ Lỗi tạo user ${user.email}:`, error.message);
        }
      }
    }
    
    console.log("🎉 Seeding hoàn tất!");
    console.log("\n📋 Thông tin đăng nhập demo:");
    console.log("👨‍🎓 Sinh viên:");
    console.log("   Email: student1@dnc.edu.vn");
    console.log("   Password: 123456");
    console.log("\n👨‍🏫 Admin:");
    console.log("   Email: admin@dnc.edu.vn");
    console.log("   Password: 123456");
    
  } catch (error) {
    console.error("❌ Seeding thất bại:", error);
  }
};

// Hàm helper để seed từ console
export const runSeed = () => {
  seedUsers().catch(console.error);
};