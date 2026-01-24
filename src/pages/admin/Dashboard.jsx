import React, { useState, useEffect } from 'react';
import {
    Users,
    Calendar,
    TrendingUp,
    FileDown,
    FileText,
    Plus,
    MoreHorizontal,
    ChevronRight,
    UserCheck,
    Clock,
    ExternalLink
} from 'lucide-react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    LineChart,
    Line
} from 'recharts';
import { useAuth } from '../../auth/AuthContext';
import { api } from '../../utils/api';
import { exportToExcel } from '../../utils/exportUtils';

const AdminDashboard = () => {
    const { user } = useAuth();
    const [events, setEvents] = useState([]);
    const [stats, setStats] = useState({
        totalStudents: 0,
        monthlyEvents: 0,
        attendanceRate: 0,
        todayCheckin: 0,
        pendingLeaves: 0
    });
    const [barData, setBarData] = useState([]);
    const [recentActivities, setRecentActivities] = useState([]);
    const [users, setUsers] = useState({});

    useEffect(() => {
        loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
        const [eventsData, usersData, attendanceData, leaveData] = await Promise.all([
            api.getEvents(),
            api.getAllUsers(),
            api.getAttendance(),
            api.getLeaveRequests()
        ]);

        setEvents(eventsData);

        // Map users
        const userMap = {};
        usersData.forEach(u => userMap[u.studentId || u.uid] = u);
        usersData.forEach(u => userMap[u.uid] = u);
        setUsers(userMap);

        // Calculate stats
        const students = usersData.filter(u => u.role === 'student');
        const currentMonth = new Date().getMonth();
        const thisMonthEvents = eventsData.filter(e => new Date(e.startTime).getMonth() === currentMonth);

        // Recent activities (last 5 check-ins)
        // Note: Realtime timestamps might need parsing if format is '20/01/2026, 08:00'
        const activities = attendanceData
            .map(a => ({
                ...a,
                studentInfo: userMap[a.studentId] || { name: 'Unknown', avatar: '' },
                eventInfo: eventsData.find(e => e.id === a.eventId) || { title: 'Unknown Event' }
            }))
            .slice(-5)
            .reverse();

        setRecentActivities(activities);

        setStats({
            totalStudents: students.length,
            monthlyEvents: thisMonthEvents.length,
            attendanceRate: 85, // Placeholder logic or complex calc needed
            todayCheckin: attendanceData.length,
            pendingLeaves: leaveData.filter(l => l.status === 'pending').length
        });

        // Generate department stats based on classId if possible, else empty
        setBarData([]);
    };

    const handleExport = () => {
        const data = events.map(e => ({
            'Tên sự kiện': e.title,
            'Địa điểm': e.location,
            'Thời gian': e.startTime,
            'Đơn vị tổ chức': e.organizer,
            'Trạng thái': e.status
        }));
        exportToExcel(data, 'Bao_cao_su_kien');
    };


    return (
        <div className="space-y-10 animate-fade-up">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight">
                        Quản trị Hệ thống 🏛️
                    </h1>
                    <p className="text-slate-500 font-medium mt-2">Chào mừng trở lại, {user?.name}. Hôm nay hệ thống ghi nhận 1,240 lượt check-in.</p>
                </div>
                <div className="flex gap-4">
                    <button onClick={handleExport} className="btn-secondary">
                        <FileDown className="w-5 h-5" />
                        <span>Xuất báo cáo</span>
                    </button>
                    <button className="btn-primary">
                        <Plus className="w-5 h-5" />
                        <span>Tạo sự kiện mới</span>
                    </button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Tổng sinh viên', value: stats.totalStudents, sub: '+0 mới', icon: Users, color: 'text-indigo-600', bg: 'bg-indigo-50' },
                    { label: 'Sự kiện tháng này', value: stats.monthlyEvents, sub: 'Đang diễn ra', icon: Calendar, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                    { label: 'Tỉ lệ chuyên cần', value: `${stats.attendanceRate}%`, sub: 'Trung bình', icon: TrendingUp, color: 'text-sky-600', bg: 'bg-sky-50' },
                    { label: 'Điểm danh hôm nay', value: stats.todayCheckin, sub: 'Lượt', icon: UserCheck, color: 'text-amber-600', bg: 'bg-amber-50' },
                    { label: 'Đơn chờ duyệt', value: stats.pendingLeaves, sub: 'Đơn xin phép', icon: FileText, color: 'text-rose-600', bg: 'bg-rose-50' },
                ].map((stat, i) => (
                    <div key={i} className="card-premium p-6">
                        <div className="flex justify-between items-start mb-6">
                            <div className={`stat-card-icon ${stat.bg}`}>
                                <stat.icon className={`w-6 h-6 ${stat.color}`} />
                            </div>
                            <button className="text-slate-300 hover:text-slate-600 transition-colors">
                                <MoreHorizontal className="w-6 h-6" />
                            </button>
                        </div>
                        <p className="text-slate-500 text-xs font-black uppercase tracking-widest">{stat.label}</p>
                        <h3 className="text-3xl font-black text-slate-900 mt-2 tracking-tight">{stat.value}</h3>
                        <p className="text-[11px] text-slate-400 font-bold mt-2 uppercase tracking-tight">{stat.sub}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Department Comparison */}
                <div className="lg:col-span-2 card-premium p-8 lg:p-10">
                    <div className="flex items-center justify-between mb-10">
                        <div>
                            <h3 className="text-2xl font-black text-slate-900 tracking-tight">So sánh tỉ lệ theo Khoa</h3>
                            <p className="text-slate-500 text-sm font-medium mt-1">Dữ liệu tính đến tuần học hiện tại.</p>
                        </div>
                    </div>
                    <div className="h-[320px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={barData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis
                                    dataKey="name"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#94a3b8', fontSize: 13, fontWeight: 700 }}
                                    dy={10}
                                />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }} />
                                <Tooltip
                                    cursor={{ fill: '#f8fafc', radius: 12 }}
                                    contentStyle={{
                                        backgroundColor: '#1e293b',
                                        borderRadius: '16px',
                                        border: 'none',
                                        color: '#fff',
                                        padding: '12px 16px'
                                    }}
                                />
                                <Bar dataKey="value" fill="#4f46e5" radius={[12, 12, 4, 4]} barSize={50} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Real-time Monitoring */}
                <div className="card-premium p-8">
                    <h3 className="text-xl font-black text-slate-900 tracking-tight mb-8">Điểm danh Real-time</h3>
                    <div className="space-y-6">
                        {recentActivities.length > 0 ? recentActivities.map((act, i) => (
                            <div key={i} className="flex items-center gap-4 group cursor-pointer">
                                <div className="relative">
                                    <img
                                        src={act.studentInfo.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${act.studentId}`}
                                        alt="Avatar"
                                        className="w-12 h-12 rounded-2xl bg-slate-100 ring-2 ring-white shadow-sm"
                                    />
                                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white shadow-sm"></div>
                                </div>
                                <div className="flex-1">
                                    <h4 className="font-bold text-slate-900 text-sm leading-none mb-1">{act.studentInfo.name || act.studentId}</h4>
                                    <p className="text-[11px] text-slate-400 font-bold uppercase tracking-tight">vừa check-in vào {act.eventInfo.title}</p>
                                </div>
                                <span className="text-[10px] text-slate-400 font-black">{act.checkIn.split(',')[1]}</span>
                            </div>
                        )) : (
                            <p className="text-slate-500 text-center py-4">Chưa có hoạt động điểm danh nào.</p>
                        )}
                    </div>
                    <button className="w-full mt-10 btn-secondary py-3 text-sm">
                        Xem tất cả hoạt động
                    </button>
                </div>
            </div>

            {/* Event Management Brief */}
            <div className="card-premium p-8">
                <div className="flex items-center justify-between mb-8">
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">Sự kiện gần đây</h3>
                    <button className="text-indigo-600 font-bold text-sm flex items-center gap-1 group">
                        Quản lý tất cả sự kiện <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-slate-100">
                                <th className="text-left py-4 px-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">Sự kiện</th>
                                <th className="text-left py-4 px-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">Thời gian</th>
                                <th className="text-left py-4 px-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">Khoa</th>
                                <th className="text-left py-4 px-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">Tỉ lệ tham gia</th>
                                <th className="text-left py-4 px-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">Trạng thái</th>
                                <th className="text-right py-4 px-2"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {events.map((event) => (
                                <tr key={event.id} className="group hover:bg-slate-50/50 transition-colors">
                                    <td className="py-5 px-2">
                                        <p className="font-bold text-slate-900 text-[15px]">{event.title}</p>
                                        <p className="text-xs text-slate-400 mt-1">{event.location}</p>
                                    </td>
                                    <td className="py-5 px-2">
                                        <div className="flex items-center gap-2 text-slate-600 font-bold text-xs uppercase tracking-tight">
                                            <Clock className="w-3.5 h-3.5" />
                                            {event.startTime.split(' ')[0]}
                                        </div>
                                    </td>
                                    <td className="py-5 px-2">
                                        <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-[10px] font-black uppercase tracking-wider">{event.organizer}</span>
                                    </td>
                                    <td className="py-5 px-2">
                                        <div className="flex items-center gap-3">
                                            <div className="flex-1 h-1.5 w-24 bg-slate-100 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-indigo-600 rounded-full"
                                                    style={{ width: `${Math.random() * 40 + 60}%` }}
                                                ></div>
                                            </div>
                                            <span className="text-xs font-black text-slate-900">85%</span>
                                        </div>
                                    </td>
                                    <td className="py-5 px-2">
                                        <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${event.status === 'upcoming'
                                            ? 'bg-amber-100 text-amber-700'
                                            : 'bg-emerald-100 text-emerald-700'
                                            }`}>
                                            {event.status}
                                        </span>
                                    </td>
                                    <td className="py-5 px-2 text-right">
                                        <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
                                            <ExternalLink className="w-5 h-5" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
