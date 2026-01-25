import { rtdb } from '../services/firebase';
import { ref, get, set, push, remove, update } from 'firebase/database';

export const api = {
    // Events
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
            name: data.title, // Ensure name is saved matching schema examples
            createdAt: new Date().toISOString()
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

    // Registrations
    getRegistrations: async (studentId) => {
        try {
            const snapshot = await get(ref(rtdb, 'registrations'));
            if (snapshot.exists()) {
                const data = snapshot.val();
                return Object.keys(data)
                    .map(key => ({ id: key, ...data[key] }))
                    .filter(item => item.userId === studentId || item.studentId === studentId);
            }
            return [];
        } catch (error) {
            console.error("Error fetching registrations:", error);
            return [];
        }
    },
    getAllRegistrations: async () => {
        try {
            const snapshot = await get(ref(rtdb, 'registrations'));
            if (snapshot.exists()) {
                const data = snapshot.val();
                return Object.keys(data).map(key => ({ id: key, ...data[key] }));
            }
            return [];
        } catch (error) {
            console.error("Error fetching all registrations:", error);
            return [];
        }
    },
    registerEvent: async (data) => {
        const regRef = push(ref(rtdb, 'registrations'));
        await set(regRef, {
            ...data,
            registeredAt: new Date().toISOString(),
            status: 'registered'
        });
        return { success: true };
    },

    // Leave Requests
    getLeaveRequests: async () => {
        try {
            const snapshot = await get(ref(rtdb, 'leaveRequests'));
            if (snapshot.exists()) {
                const data = snapshot.val();
                return Object.keys(data).map(key => ({
                    id: key,
                    ...data[key]
                }));
            }
            return [];
        } catch (error) {
            console.error("Error fetching leave requests:", error);
            return [];
        }
    },
    submitLeaveRequest: async (data) => {
        const reqRef = push(ref(rtdb, 'leaveRequests'));
        await set(reqRef, {
            ...data,
            createdAt: new Date().toISOString(),
            status: 'pending'
        });
        return { success: true };
    },
    updateLeaveRequest: async (id, data) => {
        const reqRef = ref(rtdb, `leaveRequests/${id}`);
        await update(reqRef, {
            ...data,
            resolvedAt: new Date().toISOString()
        });
        return { success: true };
    },

    // Attendance
    getAttendance: async () => {
        try {
            const snapshot = await get(ref(rtdb, 'attendance'));
            if (snapshot.exists()) {
                const data = snapshot.val();
                const list = [];
                // data structure: eventId -> userId -> { info }
                Object.keys(data).forEach(eventId => {
                    const eventAttendance = data[eventId];
                    if (eventAttendance) {
                        Object.keys(eventAttendance).forEach(userId => {
                            list.push({
                                eventId,
                                userId,
                                ...eventAttendance[userId]
                            });
                        });
                    }
                });
                return list;
            }
            return [];
        } catch (error) {
            console.error("Error fetching attendance:", error);
            return [];
        }
    },
    markAttendance: async (eventId, userId, data) => {
        const attRef = ref(rtdb, `attendance/${eventId}/${userId}`);
        const timestamp = new Date().toLocaleString('vi-VN');
        await update(attRef, {
            ...data,
            updatedAt: timestamp
        });
        return { success: true };
    },
    checkIn: async (userId, eventId, status = 'Present', score = 0) => {
        const timestamp = new Date().toLocaleString('vi-VN');
        const attRef = ref(rtdb, `attendance/${eventId}/${userId}`);
        await update(attRef, {
            checkIn: timestamp,
            status: status,
            score: score
        });
        return { success: true };
    },
    checkOut: async (userId, eventId) => {
        const timestamp = new Date().toLocaleString('vi-VN');
        const attRef = ref(rtdb, `attendance/${eventId}/${userId}`);
        await update(attRef, {
            checkOut: timestamp
        });
        return { success: true };
    },

    // User Helpers
    getAllUsers: async () => {
        try {
            const snapshot = await get(ref(rtdb, 'users'));
            if (snapshot.exists()) {
                const data = snapshot.val();
                return Object.keys(data).map(key => ({
                    uid: key,
                    ...data[key]
                }));
            }
            return [];
        } catch (error) {
            console.error("Error fetching users:", error);
            return [];
        }
    },

    findUserByStudentId: async (studentId) => {
        try {
            const snapshot = await get(ref(rtdb, 'users'));
            if (snapshot.exists()) {
                const users = snapshot.val();
                // Search for user with matching studentId
                const foundKey = Object.keys(users).find(key =>
                    users[key].studentId === studentId || key === studentId
                );
                if (foundKey) {
                    return { uid: foundKey, ...users[foundKey] };
                }
            }
            return null;
        } catch (error) {
            console.error("Error finding user:", error);
            return null;
        }
    }
};
