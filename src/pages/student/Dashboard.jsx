import React, { useState, useEffect } from 'react';
import {
    TrendingUp,
    Calendar,
    CheckCircle2,
    Award,
    ArrowUpRight,
    ChevronRight,
    Clock,
    Zap,
    Activity,
    QrCode,
    X,
    CreditCard,
    Download
} from 'lucide-react';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell
} from 'recharts';
import { useAuth } from '../../auth/AuthContext';
import { api } from '../../utils/api';



const StudentDashboard = () => {
    const { user } = useAuth();
    const [selectedQR, setSelectedQR] = useState(null);
    const [upcomingEvents, setUpcomingEvents] = useState([]);
    const [trendData, setTrendData] = useState([]);
    const [pieData, setPieData] = useState([]);
    const [stats, setStats] = useState({
        attendanceScore: 0,
        totalEvents: 0,
        participationRate: 0
        });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [events, attendance] = await Promise.all([
                    api.getEvents(),
                    api.getAttendance()
                ]);
                
                // Filter upcoming events
                setUpcomingEvents(events.filter(e => e.status !== 'completed').slice(0, 5));

                // Process attendance for this student
                if (user) {
                    const myAttendance = attendance.filter(a => {
                        console.log("compare:", a.uid, user?.uid);
                        return a.uid === user?.uid;
                    });

                    // Mock calculation for trends (e.g. grouped by week or just last 5 events)
                    // Since we don't have weeks, we'll map last 5 attendances
                    const sorted = [...myAttendance].sort(
                        (a, b) => new Date(a.checkIn) - new Date(b.checkIn)
                    );
                    const recent = sorted.slice(-8);

                    const trends = recent.map(a => ({
                        name: a.checkIn.split(',')[0], // YYYY-MM-DD
                        score: a.score || 0
                    }));

                    setTrendData(
                        trends.length ? trends : [{ name: 'Chưa có dữ liệu', score: 0 }]
                    );
                    // Process pie data
                    const onTime = myAttendance.filter(a => a.status === 'Present').length;
                    const late = myAttendance.filter(a => a.status === 'Late').length;
                    const totalEvents = events.filter(e => e.status === 'completed').length;
                    const absent = Math.max(0, totalEvents - myAttendance.length);

                    const total = onTime + late + absent || 1;
                    const attended = myAttendance.length;

                    const participationRate = totalEvents
                    ? Math.round(attended / totalEvents * 100)
                    : 0;

                    const avgScore = attended
                    ? Math.round(
                        myAttendance.reduce((sum, a) => sum + (a.score || 0), 0) / attended
                        )
                    : 0;

                    setStats({
                    attendanceScore: avgScore,
                    totalEvents: attended,
                    participationRate
                    });


                    setPieData([
                        { name: 'Đúng giờ', value: Math.round(onTime / total * 100), color: '#4f46e5' },
                        { name: 'Đi trễ', value: Math.round(late / total * 100), color: '#f59e0b' },
                        { name: 'Vắng', value: Math.round(absent / total * 100), color: '#ef4444' },
                    ]);
                }
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };
        fetchData();
    }, [user]);


    return (
        <div className="space-y-10 animate-fade-up">
            {/* Welcome Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight">
                        Chào buổi sáng, {user?.name?.split(' ').pop() || 'Sinh viên'}! 👋
                    </h1>
                    <p className="text-slate-500 font-medium mt-2 flex items-center gap-2">
                        <Activity className="w-4 h-4 text-emerald-500" />
                        Trạng thái hiện tại của bạn đang rất tốt.
                    </p>
                </div>
                <div className="flex gap-4">
                    <button className="btn-secondary hidden sm:flex">
                        <Calendar className="w-5 h-5 text-indigo-600" />
                        <span>Xem lịch trình</span>
                    </button>
                    <button className="btn-primary">
                        <span>Tham gia ngay</span>
                        <ArrowUpRight className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Điểm chuyên cần', value: stats.attendanceScore + '%', icon: TrendingUp, color: 'text-indigo-600', bg: 'bg-indigo-50', trend: '+2.5%' },
                    { label: 'Sự kiện tham gia', value: stats.totalEvents, icon: Calendar, color: 'text-emerald-600', bg: 'bg-emerald-50', trend: 'Tháng này' },
                    { label: 'Tỉ lệ tham gia', value: stats.participationRate + '%', icon: CheckCircle2, color: 'text-sky-600', bg: 'bg-sky-50', trend: 'Top 5%' },
                    { label: 'Xếp hạng lớp', value: '#' + (user?.rank || 1), icon: Award, color: 'text-amber-600', bg: 'bg-amber-50', trend: 'Cải thiện' },
                ].map((stat, i) => (
                    <div key={i} className="card-premium p-6 group">
                        <div className="flex justify-between items-start mb-6">
                            <div className={`p-4 rounded-2xl ${stat.bg}`}>
                                <stat.icon className={`w-6 h-6 ${stat.color}`} />
                            </div>
                            <span className={`text-[10px] font-black px-3 py-1.5 rounded-xl uppercase tracking-widest ${stat.trend.startsWith('+') ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                                {stat.trend}
                            </span>
                        </div>
                        <p className="text-slate-500 text-xs font-black uppercase tracking-widest leading-none">{stat.label}</p>
                        <h3 className="text-3xl font-black text-slate-900 mt-2 tracking-tight">{stat.value}</h3>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Chart */}
                <div className="lg:col-span-2 card-premium p-8 lg:p-10">
                    <div className="flex items-center justify-between mb-10">
                        <div>
                            <h3 className="text-2xl font-black text-slate-900 tracking-tight">Xu hướng chuyên cần</h3>
                            <p className="text-slate-500 text-sm font-medium mt-1">Phân tích mức độ chuyên cần qua từng tuần học.</p>
                        </div>
                        <select className="bg-slate-50 border border-slate-200 px-4 py-2 rounded-xl text-sm font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/10">
                            <option>Tuần này</option>
                            <option>Tháng này</option>
                            <option>Học kỳ này</option>
                        </select>
                    </div>
                    <div className="h-[320px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={trendData}>
                                <defs>
                                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.15} />
                                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis
                                    dataKey="name"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }}
                                    dy={10}
                                />
                                <YAxis hide domain={[0, 100]} />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: '#1e293b',
                                        borderRadius: '16px',
                                        border: 'none',
                                        color: '#fff',
                                        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
                                        padding: '12px 16px'
                                    }}
                                    itemStyle={{ color: '#fff', fontWeight: 700 }}
                                    labelStyle={{ color: '#94a3b8', marginBottom: '4px', fontWeight: 600 }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="score"
                                    stroke="#4f46e5"
                                    strokeWidth={4}
                                    fillOpacity={1}
                                    fill="url(#colorScore)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Categories Pie Chart */}
                <div className="card-premium p-8 flex flex-col items-center">
                    <div className="w-full mb-8">
                        <h3 className="text-xl font-black text-slate-900 tracking-tight">Tỉ lệ tham dự</h3>
                        <p className="text-slate-500 text-sm font-medium">Tổng kết học kỳ I - 2026</p>
                    </div>
                    <div className="h-[240px] w-full relative">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={70}
                                    outerRadius={100}
                                    paddingAngle={8}
                                    dataKey="value"
                                >
                                    {pieData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                            <span className="text-4xl font-black text-slate-900 tracking-tighter">92%</span>
                            <span className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1">Excellent</span>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 gap-4 w-full mt-8">
                        {pieData.map((item, i) => (
                            <div key={i} className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100/50">
                                <div className="flex items-center gap-3">
                                    <span className="w-3 h-3 rounded-full shadow-[0_0_8px_rgba(0,0,0,0.1)]" style={{ backgroundColor: item.color }}></span>
                                    <span className="text-slate-600 font-bold text-sm tracking-tight">{item.name}</span>
                                </div>
                                <span className="font-extrabold text-slate-900">{item.value}%</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Upcoming Events List */}
                <div className="card-premium p-8">
                    <div className="flex items-center justify-between mb-8">
                        <h3 className="text-2xl font-black text-slate-900 tracking-tight">Sự kiện sắp tới</h3>
                        <button className="text-indigo-600 font-bold text-sm hover:underline flex items-center gap-1 group">
                            Xem lịch trình <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </button>
                    </div>
                    <div className="space-y-4">
                        {upcomingEvents.length > 0 ? (
                            upcomingEvents.slice(0, 3).map((event) => (
                                <div key={event.id} className="group p-5 rounded-3xl bg-slate-50 border border-slate-100 hover:border-indigo-200 transition-all flex items-center gap-5">
                                    <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex flex-col items-center justify-center border border-slate-100 group-hover:bg-indigo-600 group-hover:border-indigo-600 transition-all duration-300">
                                        <span className="text-indigo-600 group-hover:text-white font-black leading-none text-xl">20</span>
                                        <span className="text-slate-400 group-hover:text-indigo-100 text-[10px] uppercase font-black tracking-widest mt-1">JAN</span>
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className={`w-2 h-2 rounded-full ${event.type === 'mandatory' ? 'bg-indigo-500 shadow-[0_0_8px_rgba(79,70,229,0.4)]' : 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.4)]'}`}></span>
                                            <h4 className="font-black text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1 text-lg">{event.title}</h4>
                                        </div>
                                        <div className="flex items-center gap-4 mt-2 text-slate-500 text-xs font-bold uppercase tracking-tight">
                                            <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> 08:00 - 10:00</span>
                                            <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> {event.location || 'Hội trường'}</span>
                                        </div>
                                    </div>
                                    <div className="hidden sm:block">
                                        <button
                                            onClick={() => setSelectedQR(event)}
                                            className="p-3 bg-white rounded-2xl border border-slate-200 text-indigo-600 hover:text-white hover:bg-indigo-600 hover:border-indigo-600 transition-all"
                                        >
                                            <QrCode className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-slate-500 italic">Chưa có sự kiện nào sắp tới.</p>
                        )}
                    </div>
                </div>

                {/* Activity Feed / Notifications */}
                <div className="card-premium p-8">
                    <div className="flex items-center justify-between mb-8">
                        <h3 className="text-2xl font-black text-slate-900 tracking-tight">Hoạt động mới</h3>
                        <button className="bg-indigo-50 text-indigo-600 p-2 rounded-xl">
                            <Zap className="w-5 h-5 fill-indigo-600" />
                        </button>
                    </div>
                    <div className="space-y-8">
                        {[
                            { title: 'Điểm chuyên cần đã cập nhật', time: '10 phút trước', desc: 'Hội thảo AI: Điểm chuyên cần của bạn là 95%.', color: 'bg-indigo-600' },
                            { title: 'Lời nhắc đăng ký', time: '2 giờ trước', desc: 'Đừng quên đăng ký Workshop React Modern trước 17:00 ngày mai.', color: 'bg-emerald-500' },
                            { title: 'Survey Sự kiện', time: '1 ngày trước', desc: 'Vui lòng hoàn thành khảo sát để nhận 5% điểm thưởng.', color: 'bg-amber-500' },
                        ].map((note, i) => (
                            <div key={i} className="flex gap-6 relative">
                                {i !== 2 && <div className="absolute top-10 left-[7.5px] bottom-[-32px] w-[1px] bg-slate-100"></div>}
                                <div className="relative">
                                    <div className={`w-4 h-4 rounded-full mt-1.5 ring-4 ring-white shadow-md ${note.color}`}></div>
                                </div>
                                <div>
                                    <h5 className="font-black text-slate-900 text-[15px] mb-1 leading-none">{note.title}</h5>
                                    <p className="text-slate-500 text-sm font-medium leading-relaxed">{note.desc}</p>
                                    <span className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-2 block">{note.time}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* QR Modal */}
            {selectedQR && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md" onClick={() => setSelectedQR(null)}></div>
                    <div className="bg-white rounded-[3rem] w-full max-w-md shadow-2xl relative z-10 overflow-hidden animate-in zoom-in duration-300">
                        <div className="p-8 text-center">
                            <div className="flex justify-between items-center mb-10">
                                <h3 className="text-2xl font-black text-slate-900">Mã điểm danh ✅</h3>
                                <button onClick={() => setSelectedQR(null)} className="p-3 hover:bg-slate-100 rounded-2xl transition-colors">
                                    <X className="w-6 h-6 text-slate-400" />
                                </button>
                            </div>

                            <div className="flex flex-col items-center">
                                <div className="p-6 bg-slate-50 rounded-[2.5rem] border border-slate-100 mb-8 relative group">
                                    <div className="absolute inset-0 bg-indigo-600 opacity-0 group-hover:opacity-5 transition-opacity rounded-[2.5rem]"></div>
                                    <img
                                        src={`https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${user?.studentId || user?.uid}:${selectedQR.id}`}
                                        alt="QR Code"
                                        className="w-48 h-48 mix-blend-multiply"
                                    />
                                </div>
                                <h4 className="text-xl font-black text-slate-900 mb-2">{selectedQR.title}</h4>
                                <p className="text-slate-500 font-medium text-sm px-10 leading-relaxed mb-10">
                                    Vui lòng xuất trình mã này tại quầy điểm danh để GV quét giờ đến/về.
                                </p>

                                <div className="w-full grid grid-cols-2 gap-4 mb-8">
                                    <div className="p-4 bg-indigo-50 rounded-2xl text-left border border-indigo-100">
                                        <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">Họ tên</p>
                                        <p className="text-sm font-black text-indigo-700">{user?.name}</p>
                                    </div>
                                    <div className="p-4 bg-slate-50 rounded-2xl text-left border border-slate-100">
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Mã số</p>
                                        <p className="text-sm font-black text-slate-900">{user?.studentId || user?.uid}</p>
                                    </div>
                                </div>

                                <button className="btn-primary w-full py-4 text-lg">
                                    <Download className="w-5 h-5" />
                                    <span>Tải vé tham gia</span>
                                </button>
                            </div>
                        </div>
                        <div className="bg-indigo-600 py-4 px-8 flex items-center justify-between text-white">
                            <div className="flex items-center gap-2">
                                <CreditCard className="w-4 h-4 opacity-70" />
                                <span className="text-[10px] font-black uppercase tracking-widest">Digital Ticket System</span>
                            </div>
                            <span className="text-[10px] font-black opacity-70">VALID FOR {selectedQR.type?.toUpperCase() || 'EVENT'}</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StudentDashboard;
