import React, { useState, useEffect } from 'react';
import { useAuth } from '../../auth/AuthContext';
import { api } from '../../utils/api';

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    LineChart,
    Line,
    AreaChart,
    Area,
    PieChart,
    Pie,
    Cell
} from 'recharts';
import {
    TrendingUp,
    Users,
    Calendar,
    Target,
    ArrowUpRight,
    ChevronDown,
    Download
} from 'lucide-react';



const Analytics = () => {
  const [chartData, setChartData] = useState([]);
  const [pieData, setPieData] = useState([]);
  const [kpi, setKpi] = useState({
    avgAttendance: 0,
    totalStudents: 0,
    totalEvents: 0,
    });

  const { user } = useAuth();        // nếu đang dùng user
  // import api nếu chưa có

    useEffect(() => {
    const load = async () => {
        try {
        const [events, attendance] = await Promise.all([
            api.getEvents(),
            api.getAttendance()
        ]);

        if (!user) return;

        const myAttendance = user.role === 'admin'
        ? attendance
        : attendance.filter(a => a.uid === user.uid);

        const onTime = myAttendance.filter(a => a.status === 'Present').length;
        const late = myAttendance.filter(a => a.status === 'Late').length;

        const totalEvents = events.filter(e => e.status === 'completed').length;

        const attendedEventIds = new Set(myAttendance.map(a => a.eventId));
        const absent = Math.max(0, totalEvents - attendedEventIds.size);

        const total = onTime + late + absent || 1;
        const avgAttendance = Math.round(onTime / total * 100);
        const users = await api.getUsers();
        const totalStudents = users.length;

        setKpi({
            avgAttendance,
            totalStudents,
            totalEvents
        });

        const trends = myAttendance.slice(-8).map((a, index) => ({
        name: a.checkIn
            ? new Date(a.checkIn).toLocaleDateString("vi-VN")
            : `Lần ${index + 1}`,
        score: Number(a.score) || (a.status === "Present" ? 100 : a.status === "Late" ? 70 : 0),
        avg: 75
        }));
        const chartData = Object.values(
        myAttendance.reduce((acc, cur) => {
            if (!acc[cur.eventId]) {
            acc[cur.eventId] = { name: cur.eventId, score: 0, count: 0 };
            }
            acc[cur.eventId].score += cur.score;
            acc[cur.eventId].count += 1;
            return acc;
        }, {})
        ).map(e => ({
        name: e.name,
        score: Math.round(e.score / e.count),
        avg: 85 // hoặc số cố định nếu bạn chưa có dữ liệu năm trước
        }));

        setChartData(chartData.length ? chartData : [{ name: "No data", score: 0, avg: 0 }]);
        console.log("chartData:", chartData);

        setPieData([
            { name: 'Đúng giờ', value: Math.round(onTime / total * 100), color: '#4f46e5' },
            { name: 'Đi trễ', value: Math.round(late / total * 100), color: '#f59e0b' },
            { name: 'Vắng', value: Math.round(absent / total * 100), color: '#ef4444' },
        ]);
        } catch (e) {
        console.error(e);
        }
    };

    load();
    }, [user]);


    return (
        <div className="space-y-10 animate-fade-up">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight">Thống kê & Phân tích</h1>
                    <p className="text-slate-500 font-medium mt-2">Dữ liệu phân tích toàn diện về mức độ tham gia của sinh viên.</p>
                </div>
                <div className="flex gap-4">
                    <button className="btn-secondary">
                        <Calendar className="w-5 h-5" />
                        <span>Học kỳ I - 2026</span>
                        <ChevronDown className="w-4 h-4" />
                    </button>
                    <button className="btn-primary">
                        <Download className="w-5 h-5" />
                        <span>Tải báo cáo phân tích</span>
                    </button>
                </div>
            </div>

            {/* High-level KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                    { label: 'Tỉ lệ chuyên cần trung bình', value: kpi.avgAttendance, trend: '+4.2%', icon: TrendingUp, color: 'text-indigo-600', bg: 'bg-indigo-50' },
                    { label: 'Tổng số sinh viên', value: kpi.totalStudents, trend: 'Ổn định', icon: Users, color: 'text-sky-600', bg: 'bg-sky-50' },
                    { label: 'Số sự kiện đã tổ chức', value: kpi.totalEvents, trend: '+12 mới', icon: Calendar, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                    { label: 'Mục tiêu hoàn thành', value: '92%', trend: 'Vượt 2%', icon: Target, color: 'text-amber-600', bg: 'bg-amber-50' },
                ].map((kpi, i) => (
                    <div key={i} className="card-premium p-6">
                        <div className="flex justify-between items-start mb-6">
                            <div className={`p-4 rounded-2xl ${kpi.bg}`}>
                                <kpi.icon className={`w-6 h-6 ${kpi.color}`} />
                            </div>
                            <span className="text-[10px] font-black px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-600 uppercase tracking-widest">{kpi.trend}</span>
                        </div>
                        <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest leading-none">{kpi.label}</p>
                        <h3 className="text-3xl font-black text-slate-900 mt-2 tracking-tight">{kpi.value}</h3>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Trend Comparison Chart */}
                <div className="lg:col-span-2 card-premium p-8 lg:p-10">
                    <div className="flex items-center justify-between mb-10">
                        <div>
                            <h3 className="text-2xl font-black text-slate-900 tracking-tight">Xu hướng chuyên cần học kỳ</h3>
                            <p className="text-slate-500 text-sm font-medium mt-1">So sánh tỉ lệ đi học thực tế và trung bình năm ngoái.</p>
                        </div>
                        <div className="flex items-center gap-6">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-indigo-600"></div>
                                <span className="text-xs font-bold text-slate-500">Thực tế</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-slate-200"></div>
                                <span className="text-xs font-bold text-slate-500">Trung bình</span>
                            </div>
                        </div>
                    </div>
                    <div className="h-[360px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData}>
                                <defs>
                                    <linearGradient id="colorReal" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontWeight: 600 }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontWeight: 600 }} />
                                <Tooltip
                                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}
                                />
                                <Area type="monotone" dataKey="score" stroke="#4f46e5" strokeWidth={4} fillOpacity={1} fill="url(#colorReal)" />
                                <Line type="monotone" dataKey="avg" stroke="#e2e8f0" strokeWidth={2} strokeDasharray="5 5" dot={false} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Status Distribution */}
                <div className="card-premium p-8 flex flex-col items-center">
                    <div className="w-full mb-8 text-left">
                        <h3 className="text-xl font-black text-slate-900 tracking-tight">Cơ cấu Trạng thái</h3>
                        <p className="text-slate-500 text-sm font-medium">Phân bổ tỉ lệ có mặt toàn trường.</p>
                    </div>
                    <div className="h-[280px] w-full relative">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={75}
                                    outerRadius={110}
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
                            <span className="text-4xl font-black text-slate-900 tracking-tighter">72%</span>
                            <span className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Đúng giờ</span>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 w-full mt-8">
                        {pieData.map((item, i) => (
                            <div key={i} className="flex flex-col p-3 rounded-2xl bg-slate-50 border border-slate-100">
                                <div className="flex items-center gap-2 mb-1">
                                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }}></div>
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">{item.name}</span>
                                </div>
                                <span className="text-xl font-black text-slate-900">{item.value}%</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Ranking / leaderboard */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="card-premium p-8">
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight mb-8">Top Sinh viên Chuyên cần</h3>
                    <div className="space-y-6">
                        {[1, 2, 3, 4, 5].map((i) => (
                            <div key={i} className="flex items-center gap-4 p-4 rounded-3xl bg-slate-50/50 hover:bg-white hover:shadow-lg hover:shadow-indigo-600/5 transition-all border border-transparent hover:border-indigo-100">
                                <span className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-sm ${i === 1 ? 'bg-amber-100 text-amber-600 ring-2 ring-amber-500/20' :
                                        i === 2 ? 'bg-slate-200 text-slate-600' :
                                            'bg-slate-100 text-slate-400'
                                    }`}>
                                    {i}
                                </span>
                                <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=Top${i}`} alt="" className="w-12 h-12 rounded-2xl bg-white" />
                                <div className="flex-1">
                                    <h4 className="font-bold text-slate-900">Sinh viên Xuất sắc {i}</h4>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Khoa CNTT • Lớp CNTT K66</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-lg font-black text-indigo-600">99.8%</p>
                                    <span className="text-[10px] font-black text-emerald-500 uppercase">Excellent</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="card-premium p-8 border-l-8 border-l-emerald-500">
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight mb-4">Gợi ý Hệ thống</h3>
                    <p className="text-slate-500 font-medium mb-10">Dựa trên dữ liệu 3 tháng qua, hệ thống đề xuất một số hành động:</p>
                    <div className="space-y-6">
                        {[
                            { title: 'Tăng cường điểm danh lớp Kế toán', desc: 'Tỉ lệ chuyên cần đang giảm 15% so với tháng trước.', critical: true },
                            { title: 'Vinh danh sinh viên tháng 12', desc: 'Có 142 sinh viên đạt tỉ lệ chuyên cần 100%.', critical: false },
                            { title: 'Cập nhật lại QR Code Hội trường B', desc: 'Phát hiện một số lỗi nhận diện camera tại khu vực này.', critical: true },
                        ].map((tip, i) => (
                            <div key={i} className="p-6 rounded-3xl bg-white border border-slate-100 shadow-sm flex items-start gap-4">
                                <div className={`p-3 rounded-xl ${tip.critical ? 'bg-rose-50 text-rose-500' : 'bg-emerald-50 text-emerald-500'}`}>
                                    <ArrowUpRight className="w-5 h-5" />
                                </div>
                                <div>
                                    <h4 className="font-extrabold text-slate-900">{tip.title}</h4>
                                    <p className="text-sm text-slate-400 font-medium mt-1">{tip.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Analytics;
