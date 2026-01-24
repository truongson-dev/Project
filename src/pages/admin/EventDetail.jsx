import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    ArrowLeft,
    Calendar,
    MapPin,
    Clock,
    User,
    QrCode,
    CheckCircle2,
    XCircle,
    AlertCircle,
    Users,
    Search,
    ChevronLeft,
    ChevronRight,
    Edit2,
    Save,
    X,
    UserCheck,
    UserX,
    UserMinus,
    Download,
    Plus,
    Trash2
} from 'lucide-react';
import { api } from '../../utils/api';
import { toast } from 'sonner';

const AdminEventDetail = () => {
    const { eventId } = useParams();
    const navigate = useNavigate();
    const [event, setEvent] = useState(null);
    const [attendanceList, setAttendanceList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [editingStudent, setEditingStudent] = useState(null);
    const [editForm, setEditForm] = useState({});
    const [showAddModal, setShowAddModal] = useState(false);
    const [newStudent, setNewStudent] = useState({ id: '', name: '', email: '' });
    const [quickId, setQuickId] = useState('');
    const itemsPerPage = 8;

    useEffect(() => {
        loadEventDetails();
    }, [eventId]);

    const loadEventDetails = async () => {
        try {
            const events = await api.getEvents();
            const foundEvent = events.find(e => e.id === eventId);
            if (foundEvent) {
                setEvent(foundEvent);
                generateMockAttendance();
            } else {
                toast.error('Không tìm thấy sự kiện');
                navigate('/admin/events');
            }
        } catch (error) {
            toast.error('Lỗi tải dữ liệu');
        }
        setLoading(false);
    };

    const generateMockAttendance = () => {
        const mock = [
            { id: 'STU-1001', name: 'Nguyễn Văn A', email: 'a@student.edu.vn', checkIn: '08:55', checkOut: '10:58', status: 'Present', score: 10 },
            { id: 'STU-1002', name: 'Trần Thị B', email: 'b@student.edu.vn', checkIn: '09:15', checkOut: '10:45', status: 'Late', score: 8 },
            { id: 'STU-1003', name: 'Lê Văn C', email: 'c@student.edu.vn', checkIn: '', checkOut: '', status: 'Absent', score: 0 },
            { id: 'STU-1004', name: 'Phạm Thị D', email: 'd@student.edu.vn', checkIn: '09:05', checkOut: '10:30', status: 'Present', score: 9 },
            { id: 'STU-1005', name: 'Hoàng Văn E', email: 'e@student.edu.vn', checkIn: '08:50', checkOut: '10:55', status: 'Present', score: 10 }
        ];
        setAttendanceList(mock);
    };

    const getAttendanceSummary = () => {
        const total = attendanceList.length;
        const present = attendanceList.filter(s => s.status === 'Present').length;
        const late = attendanceList.filter(s => s.status === 'Late').length;
        const absent = attendanceList.filter(s => s.status === 'Absent').length;
        return {
            total, present, late, absent,
            presentPercent: total > 0 ? Math.round((present / total) * 100) : 0,
            latePercent: total > 0 ? Math.round((late / total) * 100) : 0,
            absentPercent: total > 0 ? Math.round((absent / total) * 100) : 0
        };
    };

    const handleQuickStatus = (studentId, newStatus) => {
        const now = new Date();
        const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        setAttendanceList(prev => prev.map(s => {
            if (s.id === studentId) {
                let u = { status: newStatus };
                if (newStatus === 'Present') { u.score = 10; if (!s.checkIn) u.checkIn = timeStr; }
                else if (newStatus === 'Late') { u.score = 8; if (!s.checkIn) u.checkIn = timeStr; }
                else { u.score = 0; u.checkIn = ''; u.checkOut = ''; }
                return { ...s, ...u };
            }
            return s;
        }));
        toast.success('Đã cập nhật trạng thái');
    };

    const handleQuickCheckInInput = (e) => {
        if (e.key === 'Enter' && quickId) {
            const id = quickId.toUpperCase();
            const idx = attendanceList.findIndex(s => s.id === id);
            if (idx !== -1) {
                handleQuickStatus(id, 'Present');
                toast.success(`Check-in thành công: ${attendanceList[idx].name}`);
            } else {
                toast.warning('Không tìm thấy MSSV');
            }
            setQuickId('');
        }
    };

    const handleEditStudent = (student) => {
        setEditingStudent(student.id);
        setEditForm({ checkIn: student.checkIn, checkOut: student.checkOut, status: student.status, score: student.score });
    };

    const handleSaveEdit = (id) => {
        setAttendanceList(prev => prev.map(s => s.id === id ? { ...s, ...editForm } : s));
        setEditingStudent(null);
        toast.success('Đã lưu thay đổi');
    };

    const handleAddStudent = () => {
        if (!newStudent.id || !newStudent.name) return toast.error('Nhập đủ thông tin');
        if (attendanceList.some(s => s.id === newStudent.id)) return toast.error('Đã tồn tại');
        setAttendanceList([{ ...newStudent, checkIn: '', checkOut: '', status: 'Absent', score: 0 }, ...attendanceList]);
        setShowAddModal(false);
        setNewStudent({ id: '', name: '', email: '' });
        toast.success('Đã thêm sinh viên');
    };

    const filtered = attendanceList.filter(s =>
        (s.name.toLowerCase().includes(searchTerm.toLowerCase()) || s.id.toLowerCase().includes(searchTerm.toLowerCase())) &&
        (statusFilter === 'all' || s.status === statusFilter)
    );

    const totalPages = Math.ceil(filtered.length / itemsPerPage);
    const paginated = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
    const summary = getAttendanceSummary();

    if (loading) return <div className="flex items-center justify-center h-screen">Đang tải...</div>;
    if (!event) return null;

    return (
        <div className="p-8 space-y-8 max-w-[1600px] mx-auto pb-20 animate-fade-up">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate('/admin/events')} className="p-2 border rounded-lg hover:bg-slate-50 border-slate-200 transition-colors"><ArrowLeft /></button>
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight">{event.title}</h1>
                        <p className="text-slate-500 font-medium">{event.startTime}</p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <button onClick={() => setShowAddModal(true)} className="btn-primary flex items-center gap-2"><Plus size={18} /> Thêm Sinh Viên</button>
                    <button className="btn-secondary flex items-center gap-2" onClick={() => toast.success('Đang xuất báo cáo...')}><Download size={18} /> Xuất Excel</button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="card-premium">
                    <h2 className="text-xl font-black mb-6 flex items-center gap-3 text-slate-900"><Calendar size={20} className="text-indigo-600" /> Thông tin Sự kiện</h2>
                    <div className="space-y-4 text-slate-600">
                        <p><strong>Địa điểm:</strong> {event.location}</p>
                        <p><strong>Tổ chức:</strong> {event.organizer}</p>
                        <p className="leading-relaxed"><strong>Mô tả:</strong> {event.description || 'Chương trình đào tạo kỹ năng chuyên sâu dành cho sinh viên.'}</p>
                    </div>
                </div>
                <div className="card-premium">
                    <h2 className="text-xl font-black mb-6 flex items-center gap-3 text-slate-900"><Users size={20} className="text-indigo-600" /> Thống kê Điểm danh</h2>
                    <div className="grid grid-cols-3 gap-6">
                        <div className="text-center p-5 bg-emerald-50 rounded-2xl border border-emerald-100">
                            <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">CÓ MẶT</p>
                            <p className="text-3xl font-black text-emerald-700">{summary.present}</p>
                        </div>
                        <div className="text-center p-5 bg-yellow-50 rounded-2xl border border-yellow-100">
                            <p className="text-[10px] font-black text-yellow-600 uppercase tracking-widest mb-1">MUỘN</p>
                            <p className="text-3xl font-black text-yellow-700">{summary.late}</p>
                        </div>
                        <div className="text-center p-5 bg-red-50 rounded-2xl border border-red-100">
                            <p className="text-[10px] font-black text-red-600 uppercase tracking-widest mb-1">VẮNG</p>
                            <p className="text-3xl font-black text-red-700">{summary.absent}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="card-premium !p-0">
                <div className="p-8 border-b border-slate-100 flex flex-wrap items-center gap-6 justify-between">
                    <h2 className="text-2xl font-black text-slate-900">Danh sách Chi tiết</h2>
                    <div className="flex flex-wrap gap-4">
                        <div className="relative group">
                            <QrCode className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500 group-focus-within:animate-pulse" size={20} />
                            <input
                                type="text" placeholder="ĐIỂM DANH NHANH (Enter)..."
                                className="pl-12 pr-6 py-3 border-2 border-emerald-500 rounded-xl text-sm w-72 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 font-black placeholder:text-emerald-300 transition-all bg-emerald-50/20"
                                value={quickId} onChange={e => setQuickId(e.target.value)} onKeyDown={handleQuickCheckInInput}
                            />
                        </div>
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                            <input
                                type="text" placeholder="Tìm kiếm..."
                                className="pl-12 pr-6 py-3 border border-slate-200 rounded-xl text-sm w-64 focus:outline-none focus:border-indigo-500 bg-slate-50 focus:bg-white transition-all"
                                value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div className="flex border border-slate-200 rounded-xl overflow-hidden shrink-0">
                            {['all', 'Present', 'Late', 'Absent'].map(s => (
                                <button key={s} onClick={() => setStatusFilter(s)} className={`px-5 py-3 text-xs font-black transition-all ${statusFilter === s ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50 border-r last:border-r-0'}`}>
                                    {s === 'all' ? 'Tất cả' : s === 'Present' ? 'Có mặt' : s === 'Late' ? 'Muộn' : 'Vắng'}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-slate-50/50">
                                <th className="text-left py-5 px-8 text-xs font-black text-slate-400 uppercase tracking-widest">MSSV</th>
                                <th className="text-left py-5 px-6 text-xs font-black text-slate-400 uppercase tracking-widest">Sinh viên</th>
                                <th className="text-center py-5 px-6 text-xs font-black text-slate-400 uppercase tracking-widest">Giờ vào</th>
                                <th className="text-center py-5 px-6 text-xs font-black text-slate-400 uppercase tracking-widest">Giờ ra</th>
                                <th className="text-left py-5 px-6 text-xs font-black text-slate-400 uppercase tracking-widest">Trạng thái</th>
                                <th className="text-center py-5 px-6 text-xs font-black text-slate-400 uppercase tracking-widest">Điểm rèn luyện</th>
                                <th className="text-center py-5 px-8 text-xs font-black text-slate-400 uppercase tracking-widest">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {paginated.map(s => (
                                <tr key={s.id} className="hover:bg-slate-50/30 transition-colors">
                                    <td className="py-6 px-8 font-black text-indigo-600 text-sm">{s.id}</td>
                                    <td className="py-6 px-6"><div><p className="font-black text-slate-900 text-sm">{s.name}</p><p className="text-xs text-slate-400 mt-0.5">{s.email}</p></div></td>
                                    <td className="py-6 px-6 text-center">
                                        {editingStudent === s.id ? <input type="time" value={editForm.checkIn} onChange={e => setEditForm({ ...editForm, checkIn: e.target.value })} className="border border-slate-200 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-indigo-500/20" /> : <span className="text-sm font-bold text-slate-600">{s.checkIn || '--:--'}</span>}
                                    </td>
                                    <td className="py-6 px-6 text-center">
                                        {editingStudent === s.id ? <input type="time" value={editForm.checkOut} onChange={e => setEditForm({ ...editForm, checkOut: e.target.value })} className="border border-slate-200 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-indigo-500/20" /> : <span className="text-sm font-bold text-slate-600">{s.checkOut || '--:--'}</span>}
                                    </td>
                                    <td className="py-6 px-6">
                                        <span className={`inline-flex items-center px-4 py-1.5 rounded-full text-[11px] font-black border ${s.status === 'Present' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : s.status === 'Late' ? 'bg-yellow-50 text-yellow-700 border-yellow-100' : 'bg-red-50 text-red-700 border-red-100'}`}>
                                            {s.status === 'Present' ? 'CÓ MẶT' : s.status === 'Late' ? 'ĐẾN MUỘN' : 'VẮNG MẶT'}
                                        </span>
                                    </td>
                                    <td className="py-6 px-6 text-center font-black text-slate-900 text-sm">{s.score}đ</td>
                                    <td className="py-6 px-8">
                                        <div className="flex justify-center gap-3">
                                            {editingStudent === s.id ? (
                                                <button onClick={() => handleSaveEdit(s.id)} className="p-2.5 bg-indigo-600 text-white rounded-xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all"><Save size={18} /></button>
                                            ) : (
                                                <div className="flex items-center gap-2">
                                                    <button onClick={() => handleEditStudent(s)} className="p-2.5 border border-slate-200 rounded-xl text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors" title="Sửa chi tiết"><Edit2 size={16} /></button>
                                                    <div className="w-px h-6 bg-slate-100 mx-1"></div>
                                                    <button onClick={() => handleQuickStatus(s.id, 'Present')} className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-600 hover:text-white transition-all border border-emerald-100" title="Có mặt"><UserCheck size={16} /></button>
                                                    <button onClick={() => handleQuickStatus(s.id, 'Late')} className="p-2.5 bg-yellow-50 text-yellow-600 rounded-xl hover:bg-yellow-600 hover:text-white transition-all border border-yellow-100" title="Muộn"><UserMinus size={16} /></button>
                                                    <button onClick={() => handleQuickStatus(s.id, 'Absent')} className="p-2.5 bg-red-50 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-all border border-red-100" title="Vắng"><UserX size={16} /></button>
                                                </div>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="p-8 border-t border-slate-100 flex items-center justify-between">
                    <p className="text-sm font-bold text-slate-500 tracking-tight">Trang <span className="text-slate-900">{currentPage}</span> / {totalPages || 1}</p>
                    <div className="flex gap-3">
                        <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} className="p-3 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors disabled:opacity-30" disabled={currentPage === 1}><ChevronLeft size={20} /></button>
                        <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} className="p-3 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors disabled:opacity-30" disabled={currentPage === totalPages}><ChevronRight size={20} /></button>
                    </div>
                </div>
            </div>

            {showAddModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white w-full max-w-lg rounded-[2.5rem] p-10 shadow-3xl animate-fade-up">
                        <h2 className="text-3xl font-black text-slate-900 mb-8 tracking-tight">Thêm Sinh viên</h2>
                        <div className="space-y-6">
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Mã số sinh viên (MSSV)</label>
                                <input placeholder="Ví dụ: STU-1234" className="w-full border border-slate-200 p-4 rounded-2xl focus:outline-none focus:border-indigo-500 bg-slate-50" value={newStudent.id} onChange={e => setNewStudent({ ...newStudent, id: e.target.value.toUpperCase() })} />
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Họ và tên</label>
                                <input placeholder="Nguyễn Văn A" className="w-full border border-slate-200 p-4 rounded-2xl focus:outline-none focus:border-indigo-500 bg-slate-50" value={newStudent.name} onChange={e => setNewStudent({ ...newStudent, name: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Email (Tùy chọn)</label>
                                <input placeholder="email@student.edu.vn" className="w-full border border-slate-200 p-4 rounded-2xl focus:outline-none focus:border-indigo-500 bg-slate-50" value={newStudent.email} onChange={e => setNewStudent({ ...newStudent, email: e.target.value })} />
                            </div>
                        </div>
                        <div className="flex gap-4 mt-10">
                            <button onClick={handleAddStudent} className="flex-1 btn-primary py-4 rounded-2xl">Xác nhận Thêm</button>
                            <button onClick={() => setShowAddModal(false)} className="flex-1 btn-secondary py-4 rounded-2xl">Hủy bỏ</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminEventDetail;
