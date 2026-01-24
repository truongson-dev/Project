import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Search,
    Filter,
    Calendar,
    MapPin,
    Clock,
    Users,
    Bookmark,
    ArrowRight,
    CheckCircle2,
    AlertCircle
} from 'lucide-react';
import { api } from '../../utils/api';
import { useAuth } from '../../auth/AuthContext';
import { toast } from 'sonner';

const EventList = () => {
    const navigate = useNavigate();
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, mandatory, optional
    const [search, setSearch] = useState('');
    const { user } = useAuth();

    useEffect(() => {
        loadEvents();
    }, []);

    const loadEvents = async () => {
        try {
            const eventList = await api.getEvents();
            setEvents(eventList);
        } catch (error) {
            console.error("Error loading events:", error);
            toast.error("Không thể tải danh sách sự kiện");
        }
        setLoading(false);
    };


    const filteredEvents = events.filter(event => {
        const matchesFilter = filter === 'all' || event.type === filter;
        const matchesSearch = event.title?.toLowerCase().includes(search.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    const handleRegister = async (event) => {
        try {
            if (!user) return;
            toast.info(`Đang đăng ký: ${event.title}...`);
            await api.registerEvent({
                eventId: event.id,
                studentId: user.studentId || user.uid,
                studentName: user.name,
                eventTitle: event.title
            });
            toast.success(`Đã đăng ký thành công: ${event.title}`);
        } catch (err) {
            toast.error('Lỗi đăng ký: ' + err.message);
        }
    };

    return (
        <div className="space-y-8 animate-fade-up">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight">Khám phá Sự kiện</h1>
                    <p className="text-slate-500 font-medium mt-2">Đăng ký tham gia để nâng cao kiến thức và tích lũy điểm chuyên cần.</p>
                </div>
                <div className="flex gap-4">
                    <button className="btn-secondary" onClick={() => navigate('/student/history')}>
                        <Clock className="w-5 h-5" />
                        <span>Xem lịch trình cá nhân</span>
                    </button>
                </div>
            </div>

            {/* Filters & Search */}
            <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1 relative group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Tìm tên hội thảo, khóa học..."
                        className="input-premium pl-12 h-14"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <div className="flex gap-4">
                    <div className="flex bg-white p-1 rounded-2xl border border-slate-200 shadow-sm h-14">
                        {['all', 'mandatory', 'optional'].map((t) => (
                            <button
                                key={t}
                                onClick={() => setFilter(t)}
                                className={`px-6 rounded-xl text-sm font-bold capitalize transition-all ${filter === t
                                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                                    : 'text-slate-500 hover:bg-slate-50'
                                    }`}
                            >
                                {t === 'all' ? 'Tất cả' : t === 'mandatory' ? 'Bắt buộc' : 'Tự nguyện'}
                            </button>
                        ))}
                    </div>
                    <button className="btn-secondary h-14">
                        <Filter className="w-5 h-5" />
                        <span className="hidden sm:inline">Bộ lọc</span>
                    </button>
                </div>
            </div>

            {/* Events Grid */}
            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="card-premium h-96 animate-pulse bg-slate-100"></div>
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {filteredEvents.map((event) => (
                        <div
                            key={event.id}
                            className="card-premium group flex flex-col h-full cursor-pointer transition-transform hover:scale-[1.02]"
                            onClick={() => navigate(`/student/events/${event.id}`)}
                        >
                            {/* Event Image Placeholder with Gradient */}
                            <div className={`h-48 relative overflow-hidden bg-gradient-to-br ${event.type === 'mandatory' ? 'from-indigo-500 to-violet-600' : 'from-emerald-400 to-teal-500'
                                }`}>
                                <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
                                <div className="absolute top-4 left-4">
                                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-white shadow-lg ${event.type === 'mandatory' ? 'text-indigo-600' : 'text-emerald-600'
                                        }`}>
                                        {event.type}
                                    </span>
                                </div>
                                <button
                                    className="absolute top-4 right-4 p-2 bg-white/20 backdrop-blur-md rounded-xl text-white hover:bg-white hover:text-indigo-600 transition-all"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        // Handle bookmark
                                    }}
                                >
                                    <Bookmark className="w-5 h-5" />
                                </button>
                                <div className="absolute bottom-4 left-4 right-4 text-white">
                                    <h3 className="text-xl font-black leading-tight drop-shadow-md">{event.title}</h3>
                                </div>
                            </div>

                            <div className="p-6 flex-1 flex flex-col">
                                <div className="space-y-4 mb-8">
                                    <div className="flex items-center gap-3 text-slate-500 text-sm font-bold">
                                        <Calendar className="w-4 h-4 text-indigo-500" />
                                        <span>{event.startTime.split(' ')[0]}</span>
                                        <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                                        <Clock className="w-4 h-4 text-indigo-500" />
                                        <span>08:00 - 10:00</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-slate-500 text-sm font-bold">
                                        <MapPin className="w-4 h-4 text-indigo-500" />
                                        <span className="line-clamp-1">{event.location}</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-slate-500 text-sm font-bold">
                                        <Users className="w-4 h-4 text-indigo-500" />
                                        <span>56/{event.maxStudents} Sinh viên đã đăng ký</span>
                                    </div>
                                </div>

                                <div className="mt-auto pt-6 border-t border-slate-100 flex items-center justify-between">
                                    <div className="flex flex-col">
                                        <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Điểm thưởng</span>
                                        <span className="text-xl font-black text-indigo-600">+{event.rewardPoint}</span>
                                    </div>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleRegister(event);
                                        }}
                                        className="btn-primary py-2 px-5 rounded-xl text-sm"
                                    >
                                        Đăng ký ngay
                                        <ArrowRight className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {!loading && filteredEvents.length === 0 && (
                <div className="py-20 flex flex-col items-center justify-center text-center">
                    <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-6">
                        <AlertCircle className="w-10 h-10 text-slate-400" />
                    </div>
                    <h3 className="text-2xl font-black text-slate-900">Không tìm thấy sự kiện</h3>
                    <p className="text-slate-500 font-medium mt-2">Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm của bạn.</p>
                </div>
            )}
        </div>
    );
};

export default EventList;
