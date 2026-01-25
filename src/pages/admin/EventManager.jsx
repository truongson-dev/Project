import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Plus,
    Search,
    Calendar,
    Edit3,
    Trash2,
    MoreVertical,
    MapPin,
    Clock,
    UserPlus,
    X,
    FileCheck,
    AlertCircle,
    ExternalLink
} from 'lucide-react';
import { api } from '../../utils/api';

const EventManager = () => {
    const navigate = useNavigate();
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingEvent, setEditingEvent] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        type: 'mandatory',
        location: '',
        startTime: '',
        endTime: '',
        maxParticipants: 100,
        trainingPoints: 5,
        description: '',
        organizer: 'Khoa CNTT'
    });

    useEffect(() => {
        loadEvents();
    }, []);

    const loadEvents = async () => {
        const data = await api.getEvents();
        setEvents(data);
        setLoading(false);
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        if (editingEvent) {
            await api.updateEvent(editingEvent.id, formData);
        } else {
            await api.createEvent(formData);
        }
        closeModal();
        loadEvents();
    };

    const handleDelete = async (id) => {
        if (window.confirm('Bạn có chắc chắn muốn xóa sự kiện này?')) {
            await api.deleteEvent(id);
            loadEvents();
        }
    };

    const openModal = (event = null) => {
        if (event) {
            setEditingEvent(event);
            setFormData(event);
        } else {
            setEditingEvent(null);
            setFormData({
                title: '',
                type: 'mandatory',
                location: '',
                startTime: '',
                endTime: '',
                maxParticipants: 100,
                trainingPoints: 5,
                description: '',
                organizer: 'Khoa CNTT'
            });
        }
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingEvent(null);
    };

    return (
        <div className="space-y-8 animate-fade-up">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight">Quản lý Sự kiện</h1>
                    <p className="text-slate-500 font-medium mt-2">Tạo, chỉnh sửa và điều phối các hoạt động học tập của sinh viên.</p>
                </div>
                <button
                    onClick={() => openModal()}
                    className="btn-primary"
                >
                    <Plus className="w-5 h-5" />
                    <span>Tạo sự kiện mới</span>
                </button>
            </div>

            {/* Overview Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                    { label: 'Tổng sự kiện', value: events.length, icon: Calendar, color: 'text-indigo-600', bg: 'bg-indigo-50' },
                    { label: 'Sắp diễn ra', value: events.filter(e => e.status === 'upcoming' || e.status === 'Sắp diễn ra').length, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
                    { label: 'Đã hoàn thành', value: events.filter(e => e.status === 'completed' || e.status === 'Đã kết thúc').length, icon: FileCheck, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                    { label: 'Yêu cầu vắng', value: '12', icon: UserPlus, color: 'text-sky-600', bg: 'bg-sky-50' },
                ].map((stat, i) => (
                    <div key={i} className="card-premium p-6">
                        <div className={`p-3 rounded-2xl ${stat.bg} w-fit mb-4`}>
                            <stat.icon className={`w-6 h-6 ${stat.color}`} />
                        </div>
                        <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">{stat.label}</p>
                        <h3 className="text-2xl font-black text-slate-900 mt-1">{stat.value}</h3>
                    </div>
                ))}
            </div>

            {/* Search & Actions */}
            <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1 relative group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Tìm mã sự kiện, tên tiêu đề..."
                        className="input-premium pl-12 h-14"
                    />
                </div>
                <button className="btn-secondary h-14 px-8">Tìm kiếm</button>
            </div>

            {/* Events List */}
            <div className="card-premium p-0 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-slate-50/50">
                                <th className="text-left py-4 px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Tiêu đề & Nội dung</th>
                                <th className="text-left py-4 px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Thời gian / Địa điểm</th>
                                <th className="text-left py-4 px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Loại hình</th>
                                <th className="text-left py-4 px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Trạng thái</th>
                                <th className="text-right py-4 px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {events.map((event) => (
                                <tr key={event.id} className="group hover:bg-slate-50/30 transition-colors">
                                    <td className="py-6 px-8 max-w-sm">
                                        <p className="font-extrabold text-slate-900 leading-tight group-hover:text-indigo-600 transition-colors">{event.title}</p>
                                        <p className="text-xs text-slate-400 mt-1 font-medium">
                                            {event.organizer} • <span className="text-indigo-600 font-bold">{event.trainingPoints || 0}đ RL</span> • {event.maxParticipants || event.maxStudents || 0} người tham gia
                                        </p>
                                    </td>
                                    <td className="py-6 px-8">
                                        <div className="space-y-1.5">
                                            <div className="flex items-center gap-2 text-slate-600 font-bold text-xs uppercase tracking-tight">
                                                <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                                                {event.startTime.split(' ')[0]}
                                            </div>
                                            <div className="flex items-center gap-2 text-slate-500 font-medium text-xs">
                                                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                                                {event.location}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-6 px-8">
                                        <span className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${event.type === 'mandatory' || event.type === 'Bắt buộc' ? 'bg-indigo-100 text-indigo-700' : 'bg-emerald-100 text-emerald-700'
                                            }`}>
                                            {event.type === 'mandatory' ? 'Bắt buộc' : event.type === 'optional' ? 'Tự nguyện' : event.type}
                                        </span>
                                    </td>
                                    <td className="py-6 px-8">
                                        <span className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${event.status === 'upcoming' || event.status === 'Sắp diễn ra' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'
                                            }`}>
                                            {event.status === 'upcoming' ? 'Sắp diễn ra' : event.status === 'completed' ? 'Đã kết thúc' : event.status}
                                        </span>
                                    </td>
                                    <td className="py-6 px-8 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <button
                                                onClick={() => openModal(event)}
                                                className="p-2.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
                                            >
                                                <Edit3 className="w-5 h-5" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(event.id)}
                                                className="p-2.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                                            >
                                                <Trash2 className="w-5 h-5" />
                                            </button>
                                            <button
                                                onClick={() => navigate(`/admin/events/${event.id}`)}
                                                className="p-2.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all"
                                                title="Chi tiết & Điểm danh"
                                            >
                                                <ExternalLink className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Create/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={closeModal}></div>
                    <div className="bg-white rounded-[2.5rem] w-full max-w-2xl shadow-2xl relative z-10 overflow-hidden animate-in zoom-in duration-300">
                        <div className="p-8 flex items-center justify-between border-b border-slate-100">
                            <div>
                                <h3 className="text-2xl font-black text-slate-900 tracking-tight">{editingEvent ? 'Cập nhật sự kiện' : 'Tạo sự kiện mới'}</h3>
                                <p className="text-slate-500 text-sm font-medium">Điền thông tin chi tiết để hệ thống tạo danh sách check-in.</p>
                            </div>
                            <button onClick={closeModal} className="p-3 hover:bg-slate-100 rounded-2xl transition-colors">
                                <X className="w-6 h-6 text-slate-400" />
                            </button>
                        </div>
                        <form onSubmit={handleCreate} className="p-8 space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2 md:col-span-2">
                                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Tên sự kiện</label>
                                    <input
                                        type="text"
                                        className="input-premium py-3"
                                        placeholder="Nhập tên sự kiện..."
                                        required
                                        value={formData.title}
                                        onChange={e => setFormData({ ...formData, title: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Loại hình</label>
                                    <select
                                        className="input-premium py-3 font-bold text-sm bg-slate-50"
                                        value={formData.type}
                                        onChange={e => setFormData({ ...formData, type: e.target.value })}
                                    >
                                        <option value="mandatory">Bắt buộc</option>
                                        <option value="optional">Tự nguyện</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Địa điểm</label>
                                    <input
                                        type="text"
                                        className="input-premium py-3"
                                        placeholder="Ví dụ: Hội trường A1"
                                        required
                                        value={formData.location}
                                        onChange={e => setFormData({ ...formData, location: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Thời gian bắt đầu</label>
                                    <input
                                        type="datetime-local"
                                        className="input-premium py-3"
                                        required
                                        value={formData.startTime}
                                        onChange={e => setFormData({ ...formData, startTime: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Thời gian kết thúc</label>
                                    <input
                                        type="datetime-local"
                                        className="input-premium py-3"
                                        required
                                        value={formData.endTime}
                                        onChange={e => setFormData({ ...formData, endTime: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2 md:col-span-2">
                                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Giới hạn người tham gia</label>
                                    <input
                                        type="number"
                                        className="input-premium py-3"
                                        placeholder="Tổng số lượng người tham gia..."
                                        required
                                        value={formData.maxParticipants}
                                        onChange={e => setFormData({ ...formData, maxParticipants: parseInt(e.target.value) || 0 })}
                                    />
                                </div>
                                <div className="space-y-2 md:col-span-2">
                                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Điểm rèn luyện</label>
                                    <select
                                        className="input-premium py-3 font-bold text-sm bg-slate-50"
                                        value={formData.trainingPoints}
                                        onChange={e => setFormData({ ...formData, trainingPoints: parseInt(e.target.value) })}
                                    >
                                        <option value={5}>5 Điểm</option>
                                        <option value={10}>10 Điểm</option>
                                    </select>
                                </div>
                            </div>
                            <div className="flex gap-4 pt-4">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="flex-1 btn-secondary h-14"
                                >Hủy bỏ</button>
                                <button
                                    type="submit"
                                    className="flex-1 btn-primary h-14"
                                >{editingEvent ? 'Cập nhật' : 'Tạo sự kiện'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default EventManager;
