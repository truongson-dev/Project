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
    getRegistrations: async (uid) => {
        try {
            const snapshot = await get(ref(rtdb, 'registrations'));
            if (snapshot.exists()) {
                const data = snapshot.val();
                return Object.keys(data)
                    .map(key => ({ id: key, ...data[key] }))
                    .filter(item => item.studentId === uid);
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
            if (!snapshot.exists()) return [];

            const data = snapshot.val();
            const list = [];

            Object.entries(data).forEach(([eventId, students]) => {
                if (!students) return;

                Object.entries(students).forEach(([uid, item]) => {
                    list.push({
                        eventId,
                        uid,           // BẮT BUỘC phải có
                        status: item.status || "Absent",
                        score: item.score ?? 0,
                        checkIn: item.checkIn || "",
                        checkOut: item.checkOut || ""
                    });
                });
            });

            return list;
        } catch (e) {
            console.error(e);
            return [];
        }
    },

    markAttendance: async (eventId, uid, data) => {
        const path = `attendance/${eventId}/${uid}`;
        const attRef = ref(rtdb, path);
        await update(attRef, {
            ...data,
            timestamp: new Date().toISOString()
        });
        return { success: true };
    },

    getUsers: async () => {
        const snap = await get(ref(rtdb, 'users'));
        if (!snap.exists()) return [];
        return Object.keys(snap.val());
    },
    checkIn: async (uid, eventId) => {
        const now = new Date();
        const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

        const attRef = ref(rtdb, `attendance/${eventId}/${uid}`);
        await update(attRef, {
            checkIn: timeStr,
            status: 'Present',
            score: 10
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
