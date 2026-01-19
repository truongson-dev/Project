import { getDatabase, ref, set } from "firebase/database";
const SeedEvents = () => {
  const fakeEvents = {
    event01: {
      name: "Workshop React Cơ Bản",
      description: "Hướng dẫn React từ zero đến làm được project.",
      location: "Hội trường A1",
      type: "workshop",
      status: "open",
      startTime: "2025-03-20 08:00",
      endTime: "2025-03-20 11:00",
      maxParticipants: 100,
      createdBy: "uid_admin_01"
    },
    event02: {
      name: "Seminar AI & Machine Learning",
      description: "Giới thiệu AI và ứng dụng thực tế trong CNTT.",
      location: "Phòng B204",
      type: "seminar",
      status: "open",
      startTime: "2025-03-22 13:30",
      endTime: "2025-03-22 16:00",
      maxParticipants: 80,
      createdBy: "uid_admin_01"
    },
    event03: {
      name: "Cuộc thi Hackathon 2025",
      description: "Thi lập trình trong 24h với nhiều phần thưởng hấp dẫn.",
      location: "Tòa C - Lab 3",
      type: "competition",
      status: "open",
      startTime: "2025-04-01 07:30",
      endTime: "2025-04-02 07:30",
      maxParticipants: 50,
      createdBy: "uid_admin_02"
    },
    event04: {
      name: "Talkshow: Kỹ năng CV & Phỏng vấn",
      description: "Chia sẻ kinh nghiệm viết CV và phỏng vấn IT.",
      location: "Online (Google Meet)",
      type: "talkshow",
      status: "open",
      startTime: "2025-03-25 19:00",
      endTime: "2025-03-25 21:00",
      maxParticipants: 200,
      createdBy: "uid_admin_01"
    },
    event05: {
      name: "Ngày hội việc làm IT Job Fair",
      description: "Gặp gỡ hơn 20 doanh nghiệp công nghệ.",
      location: "Sân trường",
      type: "jobfair",
      status: "open",
      startTime: "2025-04-05 08:00",
      endTime: "2025-04-05 17:00",
      maxParticipants: 500,
      createdBy: "uid_admin_03"
    },
    event06: {
      name: "Workshop Git & GitHub",
      description: "Học cách sử dụng Git, GitHub cho teamwork.",
      location: "Phòng D101",
      type: "workshop",
      status: "closed",
      startTime: "2025-03-10 09:00",
      endTime: "2025-03-10 11:30",
      maxParticipants: 40,
      createdBy: "uid_admin_02"
    }
  };

  const handleSeed = async () => {
    const db = getDatabase();
    try {
      await set(ref(db, "events"), fakeEvents);
      alert("Đã đưa 6 sự kiện mẫu lên Firebase!");
    } catch (error) {
      alert("Lỗi: " + error.message);
    }
  };

  return (
    <button onClick={handleSeed} style={{ margin: '20px', padding: '10px' }}>
      Click để Seed Data
    </button>
    
    
  );
};

export default SeedEvents;