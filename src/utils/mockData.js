import axios from 'axios';

// Initial Users data
export const USERS = {
    STUDENT: {
        id: 'S001',
        name: 'Nguyễn Minh Tuấn',
        studentId: '20210001',
        role: 'student',
        email: 'student@dnc.edu.vn',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Tuấn',
        major: 'Công nghệ Thông tin',
        class: 'CNTT K66',
        attendanceScore: 85.5,
        rank: 12,
        totalEvents: 24,
        participationRate: 92,
    },
    ADMIN: {
        id: 'A001',
        name: 'GV. Lê Thị Mai',
        role: 'admin',
        email: 'admin@dnc.edu.vn',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Mai',
        department: 'Khoa Công nghệ Thông tin',
    }
};

// Local storage keys
const EVENTS_KEY = 'dnc_events';
const ATTENDANCE_KEY = 'dnc_attendance';
const LEAVE_REQUESTS_KEY = 'dnc_leave_requests';

// Initial Events
const initialEvents = [
    {
        id: 1,
        title: 'Hội thảo AI trong Giáo dục',
        type: 'mandatory',
        location: 'Hội trường A1',
        startTime: '2026-01-20 08:00',
        endTime: '2026-01-20 10:00',
        maxStudents: 200,
        rewardPoint: 100,
        qrCode: 'EVT_001_AI',
        status: 'upcoming',
        description: 'Tìm hiểu về ứng dụng trí tuệ nhân tạo trong học tập và giảng dạy.',
        organizer: 'Khoa CNTT',
    },
    {
        id: 2,
        title: 'Workshop Lập trình React Modern',
        type: 'optional',
        location: 'Phòng Lab B2.01',
        startTime: '2026-01-21 14:00',
        endTime: '2026-01-21 17:00',
        maxStudents: 50,
        rewardPoint: 50,
        qrCode: 'EVT_002_REACT',
        status: 'upcoming',
        description: 'Hướng dẫn xây dựng ứng dụng React chuyên nghiệp với TailwindCSS.',
        organizer: 'CLB Code DNC',
    },
    {
        id: 3,
        title: 'Seminar Blockchain & Fintech',
        type: 'mandatory',
        location: 'Hội trường C3',
        startTime: '2026-01-10 08:00',
        endTime: '2026-01-10 11:00',
        maxStudents: 150,
        rewardPoint: 80,
        qrCode: 'EVT_003_BLOCK',
        status: 'completed',
        description: 'Tương lai của tài chính số và công nghệ chuỗi khối.',
        organizer: 'Khoa Kinh tế',
    }
];

// Helper to get from local storage
const getStoredData = (key, initial) => {
    const data = localStorage.getItem(key);
    if (!data) {
        localStorage.setItem(key, JSON.stringify(initial));
        return initial;
    }
    return JSON.parse(data);
};

// Mock API Service with CRUD
export const mockApi = {
    // Auth
    login: async (email, password) => {
        await new Promise(r => setTimeout(r, 800));
        if (email === 'student@dnc.edu.vn') return { user: USERS.STUDENT, token: 'mock-jwt-student' };
        if (email === 'admin@dnc.edu.vn') return { user: USERS.ADMIN, token: 'mock-jwt-admin' };
        throw new Error('Sai tài khoản hoặc mật khẩu');
    },

    // Events CRUD
    getEvents: async () => {
        await new Promise(r => setTimeout(r, 400));
        return getStoredData(EVENTS_KEY, initialEvents);
    },

    createEvent: async (event) => {
        const events = getStoredData(EVENTS_KEY, initialEvents);
        const newEvent = { ...event, id: Date.now(), status: 'upcoming' };
        localStorage.setItem(EVENTS_KEY, JSON.stringify([...events, newEvent]));
        return newEvent;
    },

    updateEvent: async (id, updatedEvent) => {
        const events = getStoredData(EVENTS_KEY, initialEvents);
        const updated = events.map(e => e.id === id ? { ...e, ...updatedEvent } : e);
        localStorage.setItem(EVENTS_KEY, JSON.stringify(updated));
        return updatedEvent;
    },

    deleteEvent: async (id) => {
        const events = getStoredData(EVENTS_KEY, initialEvents);
        const filtered = events.filter(e => e.id !== id);
        localStorage.setItem(EVENTS_KEY, JSON.stringify(filtered));
        return id;
    },

    // Attendance
    getAttendance: async () => {
        const attendance = getStoredData(ATTENDANCE_KEY, []);
        return attendance;
    },

    checkIn: async (studentId, eventId) => {
        const attendance = getStoredData(ATTENDANCE_KEY, []);
        const newEntry = {
            id: Date.now(),
            studentId,
            eventId,
            checkIn: new Date().toLocaleString(),
            status: 'on-time',
            score: 100
        };
        localStorage.setItem(ATTENDANCE_KEY, JSON.stringify([...attendance, newEntry]));
        return newEntry;
    },

    // Leave Requests
    getLeaveRequests: async () => {
        return getStoredData(LEAVE_REQUESTS_KEY, []);
    },

    submitLeaveRequest: async (request) => {
        const requests = getStoredData(LEAVE_REQUESTS_KEY, []);
        const newRequest = { ...request, id: Date.now(), status: 'pending', createdAt: new Date().toLocaleString() };
        localStorage.setItem(LEAVE_REQUESTS_KEY, JSON.stringify([...requests, newRequest]));
        return newRequest;
    }
};

// Export EVENTS for backward compatibility in dashboard
export const EVENTS = getStoredData(EVENTS_KEY, initialEvents);
