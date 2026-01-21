import { rtdb } from '../services/firebase';
import { ref, get, set, push, remove, update } from 'firebase/database';

export const EVENTS = [];

export const USERS = {
    STUDENT: {
        uid: 'demo_student',
        studentId: 'SV001',
        name: 'Nguyễn Minh Tuấn',
        email: 'student@test.com',
        role: 'student',
        class: 'CNTT K66',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Tuấn',
        attendanceScore: 95
    },
    ADMIN: {
        uid: 'demo_admin',
        name: 'GV. Trần Thị B',
        email: 'admin@test.com',
        role: 'admin',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=GVB'
    }
};

export const mockApi = {
    // Leave Requests
    getLeaveRequests: async () => {
        await new Promise(resolve => setTimeout(resolve, 500));
        return [
            {
                id: 1,
                title: 'Nghỉ ốm',
                reason: 'Sốt cao, đau họng',
                date: '2025-01-20',
                createdAt: '2025-01-18, 09:00',
                status: 'pending',
                type: 'reason_illness'
            }
        ];
    },
    submitLeaveRequest: async (data) => {
        await new Promise(resolve => setTimeout(resolve, 500));
        return { success: true };
    },

    // Events (Now using Realtime Database)
    getEvents: async () => {
        try {
            const eventsRef = ref(rtdb, 'events');
            const snapshot = await get(eventsRef);
            if (snapshot.exists()) {
                const data = snapshot.val();
                return Object.keys(data).map(key => ({
                    id: key,
                    title: data[key].name || data[key].title,
                    ...data[key]
                }));
            }
            return [];
        } catch (error) {
            console.error("Error fetching events:", error);
            return [];
        }
    },
    createEvent: async (data) => {
        const eventsRef = ref(rtdb, 'events');
        const newEventRef = push(eventsRef);
        await set(newEventRef, {
            ...data,
            name: data.title // Ensure name is saved
        });
        return { ...data, id: newEventRef.key };
    },
    updateEvent: async (id, data) => {
        const eventRef = ref(rtdb, `events/${id}`);
        await update(eventRef, {
            ...data,
            name: data.title || data.name
        });
        return { ...data, id };
    },
    deleteEvent: async (id) => {
        const eventRef = ref(rtdb, `events/${id}`);
        await remove(eventRef);
        return { success: true };
    },

    // Attendance
    getAttendance: async () => {
        await new Promise(resolve => setTimeout(resolve, 500));
        return [
            {
                studentId: 'S001',
                checkIn: '2026-01-19, 08:05',
                status: 'on-time',
                score: 10
            },
            {
                studentId: 'S002',
                checkIn: '2026-01-19, 08:30',
                status: 'late',
                score: 7
            }
        ];
    },
    checkIn: async (studentId, eventId) => {
        await new Promise(resolve => setTimeout(resolve, 500));
        return { success: true };
    }
};
