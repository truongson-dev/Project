import React, { useState, useEffect } from 'react';
import {
    History,
    Calendar,
    Clock,
    FileDown,
    Search,
    CheckCircle2,
    Clock3,
    XCircle,
    MoreVertical,
    Activity
} from 'lucide-react';
import { db } from '../../services/firebase';
import { rtdb } from '../../services/firebase';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { ref, get, child } from 'firebase/database';
import { useAuth } from '../../auth/AuthContext';

const HistoryPage = () => {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();
    const attendanceCollection = collection(db, 'attendance');

    useEffect(() => {
        if (user) {
            loadHistory();
        }
    }, [user]);

    const loadHistory = async () => {
        try {
            const attendanceSnap = await get(ref(rtdb, "attendance"));
            const eventsSnap = await get(ref(rtdb, "events"));

            const attendance = attendanceSnap.val();
            const events = eventsSnap.val();

            const uid = user.uid;

            const result = [];

            for (const eventId in attendance) {
                const record = attendance[eventId][uid];
                if (!record) continue;

                const event = events[eventId];

                result.push({
                    id: eventId,
                    eventName: event?.title || "Không rõ",
                    location: event?.location || "",
                    checkIn: record.checkIn,
                    score: record.score,
                    status: record.status
                });
            }

            setHistory(result);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };




    const formatDate = (timestamp) => {
        if (!timestamp) return { date: '--/--', time: '--:--' };

        let dateObj;
        if (timestamp.seconds) {
            dateObj = new Date(timestamp.seconds * 1000);
        } else if (typeof timestamp === 'string') {
            // Handle DD/MM/YYYY format if present
            if (timestamp.includes('/')) {
                const parts = timestamp.split(/[\s,]+/);
                const dateParts = parts[0].split('/');
                if (dateParts.length === 3) {
                    // Try to construct YYYY-MM-DD
                    const isoStr = `${dateParts[2]}-${dateParts[1]}-${dateParts[0]}T${parts[1] || '00:00'}`;
                    dateObj = new Date(isoStr);
                }
            }
            if (!dateObj || isNaN(dateObj.getTime())) {
                dateObj = new Date(timestamp);
            }
        } else {
            dateObj = timestamp;
        }

        if (isNaN(dateObj.getTime())) return { date: '--/--', time: '--:--' };

        return {
            date: dateObj.toLocaleDateString('vi-VN'),
            time: dateObj.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
        };
    };

    return (
        <div className="space-y-8 animate-fade-up">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight">Lịch sử Chuyên cần</h1>
                    <p className="text-slate-500 font-medium mt-2">Theo dõi chi tiết các lần tham gia sự kiện của bạn.</p>
                </div>
                <button className="btn-secondary">
                    <FileDown className="w-5 h-5" />
                    <span>Tải lịch sử (PDF)</span>
                </button>
            </div>

            {/* Stats Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { label: 'Tổng lần tham gia', value: history.length, icon: History, color: 'text-indigo-600', bg: 'bg-indigo-50' },
                    { label: 'Số giờ tích lũy', value: '0h', icon: Clock, color: 'text-emerald-600', bg: 'bg-emerald-50' }, // Todo: Calculate real hours
                    { label: 'Hiệu suất chuyên cần', value: '100%', icon: Activity, color: 'text-sky-600', bg: 'bg-sky-50' },
                ].map((stat, i) => (
                    <div key={i} className="card-premium p-6 flex items-center gap-6">
                        <div className={`p-4 rounded-2xl ${stat.bg}`}>
                            <stat.icon className={`w-7 h-7 ${stat.color}`} />
                        </div>
                        <div>
                            <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">{stat.label}</p>
                            <h3 className="text-2xl font-black text-slate-900 mt-1">{stat.value}</h3>
                        </div>
                    </div>
                ))}
            </div>

            {/* History Table */}
            <div className="card-premium p-0 overflow-hidden">
                <div className="p-8 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
                    <h3 className="text-xl font-black text-slate-900 tracking-tight">Chi tiết hoạt động</h3>
                    <div className="relative w-full md:w-80 group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 w-4 h-4" />
                        <input
                            type="text"
                            placeholder="Tìm kiếm sự kiện..."
                            className="w-full bg-slate-50 border-none px-10 py-2.5 rounded-xl text-sm font-medium focus:ring-4 focus:ring-indigo-500/10 transition-all"
                        />
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-slate-50/50">
                                <th className="text-left py-4 px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Sự kiện</th>
                                <th className="text-left py-4 px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Thời gian</th>
                                <th className="text-left py-4 px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Check-in / Out</th>
                                <th className="text-left py-4 px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Điểm số</th>
                                <th className="text-left py-4 px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Trạng thái</th>
                                <th className="text-right py-4 px-8"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {history.length > 0 ? history.map((row) => {
                                const checkIn = formatDate(row.checkIn);
                                const checkOut = formatDate(row.checkOut);

                                return (
                                    <tr key={row.id} className="group hover:bg-slate-50/30 transition-colors">
                                        {console.log(row)}
                                        <td className="py-5 px-8">
                                            <p className="font-bold text-slate-900">{row.eventName || 'Sự kiện hệ thống'}</p>
                                            <p className="text-xs text-slate-400 mt-0.5">{row.location || 'Hội trường C3'}</p>
                                        </td>
                                        <td className="py-5 px-8">
                                            <div className="flex items-center gap-2 text-slate-600 font-bold text-xs uppercase tracking-tight">
                                                <Calendar className="w-3.5 h-3.5" />
                                                {checkIn.date}
                                            </div>
                                        </td>
                                        <td className="py-5 px-8">
                                            <div className="flex flex-col gap-1">
                                                <div className="flex items-center gap-1.5 text-[11px] font-black text-slate-400">
                                                    <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                                                    IN: {checkIn.time}
                                                </div>
                                                <div className="flex items-center gap-1.5 text-[11px] font-black text-slate-400">
                                                    <XCircle className="w-3 h-3 text-slate-300" />
                                                    OUT: {checkOut.time}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-5 px-8">
                                            <span className="text-sm font-black text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-xl">{row.score || 0}%</span>
                                        </td>
                                        <td className="py-5 px-8">
                                            <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${row.status === 'late' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                                                }`}>
                                                <div className={`w-1.5 h-1.5 rounded-full ${row.status === 'late' ? 'bg-amber-500' : 'bg-emerald-500'}`}></div>
                                                {row.status === 'late' ? 'ĐI MUỘN' : 'ĐÚNG GIỜ'}
                                            </div>
                                        </td>
                                        <td className="py-5 px-8 text-right">
                                            <button className="p-2 text-slate-300 hover:text-slate-600 transition-colors">
                                                <MoreVertical className="w-5 h-5" />
                                            </button>
                                        </td>
                                    </tr>
                                )
                            }) : (
                                <tr>
                                    <td colSpan="6" className="py-20 text-center">
                                        <p className="text-slate-400 font-bold">Chưa có dữ liệu lịch sử.</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default HistoryPage;
