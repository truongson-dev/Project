const { initializeApp } = require("firebase/app");
const { getDatabase, ref, set } = require("firebase/database");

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

const TARGET_UID = "aNGbE78TcmPzYDUANrMqfXLp82K2";
const TARGET_STUDENT_ID = "SV004";

const seedData = async () => {
    console.log("Starting seed process...");

    // // 1. Create User
    // console.log("Creating user data...");
    // await set(ref(db, `users/${TARGET_UID}`), {
    //     uid: TARGET_UID,
    //     email: "sv4@test.com",
    //     name: "SV 4",
    //     role: "student",
    //     studentId: TARGET_STUDENT_ID,
    //     class: "CNTT K66",
    //     avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=SV4",
    //     department: "Công nghệ Thông tin",
    //     attendanceScore: 88
    // });

    // // 2. Create Past Events
    // console.log("Creating events...");
    // const events = [
    //     {
    //         id: "evt_seed_01",
    //         title: "Workshop React Basics",
    //         startTime: "2025-12-01 08:00",
    //         location: "Hội trường A",
    //         status: "completed",
    //         organizer: "Khoa CNTT",
    //         type: "mandatory",
    //         maxParticipants: 100
    //     },
    //     {
    //         id: "evt_seed_02",
    //         title: "Seminar AI Technology",
    //         startTime: "2025-12-15 14:00",
    //         location: "Phòng B201",
    //         status: "completed",
    //         organizer: "CLB AI",
    //         type: "optional",
    //         maxParticipants: 50
    //     },
    //     {
    //         id: "evt_seed_03",
    //         title: "Career Talk 2025",
    //         startTime: "2026-01-05 09:00",
    //         location: "Hội trường C",
    //         status: "completed",
    //         organizer: "Phòng CTSV",
    //         type: "mandatory",
    //         maxParticipants: 200
    //     },
    //     {
    //         id: "evt_seed_04",
    //         title: "Hackathon Kickoff",
    //         startTime: "2026-01-10 08:00",
    //         location: "Online",
    //         status: "completed",
    //         organizer: "Khoa CNTT",
    //         type: "optional",
    //         maxParticipants: 100
    //     },
    //     {
    //         id: "evt_seed_05",
    //         title: "Examination Rules",
    //         startTime: "2026-01-20 08:00",
    //         location: "Hội trường A",
    //         status: "completed",
    //         organizer: "Phòng Đào tạo",
    //         type: "mandatory",
    //         maxParticipants: 500
    //     },
    //     {
    //         id: "evt_seed_06",
    //         title: "Upcoming Java Workshop",
    //         startTime: "2026-02-01 08:00",
    //         location: "Lab 3",
    //         status: "upcoming",
    //         organizer: "Khoa CNTT",
    //         type: "mandatory",
    //         maxParticipants: 40
    //     }
    // ];

    // for (const evt of events) {
    //     await set(ref(db, `events/${evt.id}`), evt);
    // }

    // 3. Create Attendance Records
    console.log("Creating attendance records...");
    const attendanceRecords = [
        { eventId: "evt_seed_06", status: "on-time", score: 20, time: "2025-12-01, 07:55" },
        { eventId: "evt_seed_07", status: "late", score: 8, time: "2025-12-15, 14:15" },
        { eventId: "evt_seed_08", status: "on-time", score: 40, time: "2026-01-05, 08:50" },
        // evt_seed_04 skipped (absent)
        { eventId: "evt_seed_09", status: "on-time", score: 20, time: "2026-01-20, 07:58" }
    ];

    for (const att of attendanceRecords) {
        await set(ref(db, `attendance/${att.eventId}/${TARGET_UID}`), {
            checkIn: att.time,
            status: att.status,
            score: att.score,
            studentId: TARGET_UID // Often used for mapping if nested by event only
        });

        // Also map by studentId if needed by schema (api.js uses attendance/{eventId}/{studentId})
        // The above structure is correct for api.js implementation:
        // getAttendance loops Object.keys(data).forEach(eventId => ... data[eventId][studentId])
    }

    // Also add to registrations for "My Events" view (optional but good)
//     console.log("Creating registrations...");
//     const reg1 = ref(db, `registrations/reg_${TARGET_UID}_06`);
//     await set(reg1, {
//         eventId: "evt_seed_06",
//         studentId: TARGET_UID,
//         studentName: "SV 4",
//         eventTitle: "Upcoming Java Workshop",
//         registeredAt: new Date().toISOString(),
//         status: "registered"
//     });

    console.log("Seed completed successfully!");
    process.exit(0);
};

seedData().catch(err => {
    console.error("Seed failed:", err);
    process.exit(1);
});
