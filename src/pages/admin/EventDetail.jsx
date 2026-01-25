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
    TrendingUp,
    Users,
    Award,
    Search,
    Filter,
    ChevronLeft,
    ChevronRight,
    Plus,
    Download,
    Calculator,
    RefreshCw,
    UserCheck,
    UserX,
    UserMinus,
    Save,
    Edit2
} from 'lucide-react';
import { api } from '../../utils/api';
import { toast } from 'sonner';
import { ref, get, update } from "firebase/database";
import { rtdb } from "../../services/firebase";

const AdminEventDetail = () => {
    const { eventId } = useParams();
    const navigate = useNavigate();
    const [event, setEvent] = useState(null);
    const [attendanceList, setAttendanceList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);

    // Admin specific states
    const [usersMap, setUsersMap] = useState({});
    const [editingStudent, setEditingStudent] = useState(null);
    const [editForm, setEditForm] = useState({});
    const [showAddModal, setShowAddModal] = useState(false);
    const [newStudentId, setNewStudentId] = useState('');
    const [quickId, setQuickId] = useState('');

    const itemsPerPage = 8; // Admin sees more rows

    useEffect(() => {
        loadData();
    }, [eventId]);

    const loadData = async () => {
        setLoading(true);
        try {
            // 1. Fetch Event
            const events = await api.getEvents();
            const foundEvent = events.find(e => e.id === eventId);
            if (!foundEvent) {
                toast.error("Không tìm thấy sự kiện");
                navigate("/admin/events");
                return;
            }
            setEvent(foundEvent);

            // 2. Fetch Users for Admin View (Real Names)
            const allUsers = await api.getAllUsers();
            const uMap = {};
            allUsers.forEach(u => {
                if (u.uid) {
                    uMap[u.uid] = u;
                }

            });
            setUsersMap(uMap);

            // 3. Fetch Registrations & Attendance
            const regSnap = await get(ref(rtdb, 'registrations'));
            const registrations = regSnap.exists() ? regSnap.val() : {};
            const eventRegs = Object.values(registrations).filter(r => r.eventId === eventId);

            const attSnap = await get(ref(rtdb, `attendance/${eventId}`));
            const attendanceData = attSnap.exists() ? attSnap.val() : {};

            // 4. Merge Data
            const mergedList = [];
            const processedUids = new Set();

            // From Registrations
            eventRegs.forEach(reg => {
                let uid = reg.studentId;

                // fallback nếu studentId là MSSV (SV004) chứ không phải UID
                if (!uMap[uid]) {
                    const found = Object.values(uMap).find(u => u.studentId === reg.studentId);
                    uid = found?.uid;
                }
                if (!uid) return;
                if (processedUids.has(uid)) return; // chặn trùng
                processedUids.add(uid);
                const userInfo = uMap[uid] || { name: 'Unknown', studentId: 'N/A', email: '' };
                const attRecord = attendanceData[uid];

                mergedList.push({
                    uid: uid,
                    id: userInfo.studentId || 'N/A',
                    name: attRecord?.name || userInfo.name || 'Unknown',
                    email: userInfo.email || '',
                    checkIn: attRecord?.checkIn || '',
                    checkOut: attRecord?.checkOut || '',
                    status: attRecord?.status || 'Registered',
                    score: attRecord?.score || 0
                });
            });

            // From Walk-ins (Attendance but no Registration)
            Object.keys(attendanceData).forEach(uid => {
                if (!processedUids.has(uid)) {
                    const userInfo = uMap[uid] || { name: 'Unknown', studentId: 'N/A', email: '' };
                    const attRecord = attendanceData[uid];
                    mergedList.push({
                        uid: uid,
                        id: userInfo.studentId || 'N/A',
                        name: userInfo.name || 'Unknown',
                        email: userInfo.email || '',
                        checkIn: attRecord?.checkIn || '',
                        checkOut: attRecord?.checkOut || '',
                        status: attRecord?.status || 'Present',
                        score: attRecord?.score || 0
                    });
                }
            });

            setAttendanceList(mergedList);

        } catch (err) {
            console.error(err);
            toast.error("Lỗi tải dữ liệu");
        } finally {
            setLoading(false);
        }
    };

    // --- Admin Actions ---

const handleQuickStatus = async (uid, newStatus) => {
    try {
        const now = new Date();
        const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

        const student = attendanceList.find(s => s.uid === uid);

        let updateData = {
            status: newStatus,
            name: student?.name || 'Unknown'
        };

        if (newStatus === 'Present') {
            updateData.score = 10;
            updateData.checkIn = timeStr;
        } else if (newStatus === 'Late') {
            updateData.score = 8;
            updateData.checkIn = timeStr;
        } else {
            updateData.score = 0;
            updateData.checkIn = '';
            updateData.checkOut = '';
        }

        await update(ref(rtdb, `attendance/${eventId}/${uid}`), updateData);
        await loadData();
        toast.success("Đã điểm danh")
    } catch (error) {
        toast.error('Lỗi cập nhật');
    }
};


    const handleAutoCalculate = async () => {
        if (!window.confirm('Tự động tính điểm cho tất cả sinh viên?')) return;
        try {
            const updates = {};
            const points = event.trainingPoints || 5;

            attendanceList.forEach(student => {
                let status = student.status;
                let score = student.score;

                if (student.checkIn && (status === 'Registered' || !status)) {
                    status = 'Present';
                }

                if (status === 'Present') score = 10;
                else if (status === 'Late') score = 8;
                else { status = 'Absent'; score = 0; }

                updates[`attendance/${eventId}/${student.uid}/status`] = status;
                updates[`attendance/${eventId}/${student.uid}/score`] = score;
            });

            await update(ref(rtdb), updates);
            toast.success('Đã cập nhật điểm số');
            loadData();
        } catch (error) {
            toast.error('Lỗi tính điểm');
        }
    };

    const handleAddStudent = async () => {
        if (!newStudentId) return toast.error('Vui lòng nhập MSSV');
        const inputId = newStudentId.toUpperCase().trim();
        const allUsers = Object.values(usersMap);
        const foundUser = allUsers.find(u => u.studentId === inputId);

        if (!foundUser) return toast.error('MSSV không tồn tại trong hệ thống');
        if (attendanceList.some(s => s.uid === foundUser.uid)) return toast.error('Sinh viên đã có trong danh sách');

        await update(ref(rtdb, `attendance/${eventId}/${foundUser.uid}`), {
            status: 'Registered', score: 0, checkIn: '', checkOut: ''
        });

        setShowAddModal(false);
        setNewStudentId('');
        toast.success(`Đã thêm: ${foundUser.name}`);
        loadData();
    };

    const handleQuickCheckInInput = async (e) => {
        if (e.key === 'Enter' && quickId) {
            const inputId = quickId.toUpperCase().trim();
            const student = attendanceList.find(
                s => s.studentId === inputId || s.id === inputId
                );

            if (student) {
                await handleQuickStatus(student.uid, 'Present');
                setQuickId('');
            } else {
                toast.warning('Không tìm thấy sinh viên trong danh sách');
            }
        }
    };

    // --- View Logic ---

    const getAttendanceSummary = () => {
        const total = attendanceList.length;
        const present = attendanceList.filter(s => s.status === 'Present').length;
        const late = attendanceList.filter(s => s.status === 'Late').length;
        const absent = attendanceList.filter(s => s.status === 'Absent' || s.status === 'Registered').length; // Registered counts as absent until checked in

        return {
            total, present, late, absent,
            presentPercent: total > 0 ? Math.round((present / total) * 100) : 0,
            latePercent: total > 0 ? Math.round((late / total) * 100) : 0,
            absentPercent: total > 0 ? Math.round((absent / total) * 100) : 0
        };
    };

    const filteredAttendance = attendanceList.filter(student => {
        const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            student.id.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || student.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const totalPages = Math.ceil(filteredAttendance.length / itemsPerPage);
    const paginatedAttendance = filteredAttendance.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const summary = getAttendanceSummary();

    if (loading) return (
        <div className="flex items-center justify-center h-screen">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
    );
    if (!event) return null;

    return (
        <div className="space-y-6 animate-fade-up max-w-[1600px] mx-auto p-8 pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/admin/events')}
                        className="p-2 hover:bg-slate-100 rounded-lg transition-colors border border-slate-200"
                    >
                        <ArrowLeft className="w-6 h-6 text-slate-600" />
                    </button>
                    <div>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tight">{event.title}</h1>
                        <p className="text-slate-500 font-medium mt-1">
                            {event.type === 'mandatory' ? 'Bắt buộc' : 'Tự nguyện'} | {event.startTime.split(' ')[0]}
                        </p>
                    </div>
                </div>
                {/* Admin Actions Toolbar */}
                <div className="flex gap-3">
                    <button onClick={handleAutoCalculate} className="btn-secondary flex items-center gap-2 text-indigo-700 bg-indigo-50 border-indigo-100">
                        <Calculator size={18} /> Tính điểm
                    </button>
                    <button onClick={() => setShowAddModal(true)} className="btn-primary flex items-center gap-2">
                        <Plus size={18} /> Thêm SV
                    </button>
                </div>
            </div>

            {/* Info & Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Event Information Card (Student Style) */}
                <div className="card-premium">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-black text-slate-900">Thông tin Sự kiện</h2>
                        <button onClick={() => navigate(`/admin/events`)} className="text-indigo-600 text-xs font-bold hover:underline">Chỉnh sửa</button>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="text-xs font-black text-slate-400 uppercase tracking-wider">Mô tả:</label>
                            <p className="text-sm text-slate-700 mt-1 leading-relaxed">
                                {event.description || 'Không có mô tả chi tiết.'}
                            </p>
                        </div>

                        <div>
                            <label className="text-xs font-black text-slate-400 uppercase tracking-wider">Địa điểm:</label>
                            <div className="flex items-center gap-2 mt-1">
                                <MapPin className="w-4 h-4 text-indigo-500" />
                                <p className="text-sm font-bold text-slate-700">{event.location}</p>
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-black text-slate-400 uppercase tracking-wider">Hình thức check-in:</label>
                            <div className="flex items-center gap-2 mt-1">
                                <QrCode className="w-4 h-4 text-indigo-500" />
                                <p className="text-sm font-bold text-slate-700">QR Code / Thủ công</p>
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-black text-slate-400 uppercase tracking-wider">Trạng thái:</label>
                            <div className="mt-1">
                                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black ${event.status === 'completed' ? 'bg-emerald-100 text-emerald-700' :
                                        event.status === 'upcoming' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'
                                    }`}>
                                    <CheckCircle2 className="w-3 h-3" />
                                    {event.status === 'completed' ? 'Đã kết thúc' : event.status === 'upcoming' ? 'Sắp diễn ra' : event.status}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Attendance Summary Card (Student Style with Progress Bar) */}
                <div className="card-premium">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-black text-slate-900">Thống kê Điểm danh</h2>
                        <button onClick={loadData} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><RefreshCw size={16} /></button>
                    </div>

                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <span className="text-sm font-bold text-slate-600">Tổng đăng ký:</span>
                            <span className="text-2xl font-black text-slate-900">{summary.total}</span>
                        </div>

                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                                    <span className="text-sm font-bold text-slate-600">Có mặt (Present):</span>
                                </div>
                                <span className="text-lg font-black text-emerald-600">{summary.present} ({summary.presentPercent}%)</span>
                            </div>

                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                                    <span className="text-sm font-bold text-slate-600">Đến muộn (Late):</span>
                                </div>
                                <span className="text-lg font-black text-yellow-600">{summary.late} ({summary.latePercent}%)</span>
                            </div>

                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                                    <span className="text-sm font-bold text-slate-600">Vắng (Absent):</span>
                                </div>
                                <span className="text-lg font-black text-red-600">{summary.absent} ({summary.absentPercent}%)</span>
                            </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="mt-6">
                            <div className="h-3 bg-slate-100 rounded-full overflow-hidden flex">
                                <div className="bg-emerald-500 transition-all duration-500" style={{ width: `${summary.presentPercent}%` }}></div>
                                <div className="bg-yellow-500 transition-all duration-500" style={{ width: `${summary.latePercent}%` }}></div>
                                <div className="bg-red-500 transition-all duration-500" style={{ width: `${summary.absentPercent}%` }}></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Attendance List */}
            <div className="card-premium">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-black text-slate-900">Danh sách Điểm danh</h2>
                    <div className="flex items-center gap-3">
                        {/* Quick Check-in Input for Admin */}
                        <div className="relative group hidden md:block">
                            <QrCode className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-indigo-500" />
                            <input
                                type="text"
                                placeholder="Nhập MSSV check-in..."
                                className="pl-9 pr-4 py-2 border border-indigo-200 bg-indigo-50 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-bold"
                                value={quickId}
                                onChange={(e) => setQuickId(e.target.value)}
                                onKeyDown={handleQuickCheckInInput}
                            />
                        </div>

                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Tìm kiếm..."
                                className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <button className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                            <Filter className="w-4 h-4 text-slate-600" />
                        </button>
                    </div>
                </div>

                {/* Filter Tabs */}
                <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                    {['all', 'Present', 'Late', 'Absent'].map((status) => (
                        <button
                            key={status}
                            onClick={() => setStatusFilter(status)}
                            className={`px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition-all ${statusFilter === status
                                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                        >
                            {status === 'all' ? 'Tất cả' : status === 'Present' ? 'Có mặt' : status === 'Late' ? 'Muộn' : 'Vắng'}
                        </button>
                    ))}
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-slate-200">
                                <th className="text-left py-4 px-6 text-xs font-black text-slate-500 uppercase tracking-wider">MSSV</th>
                                <th className="text-left py-4 px-6 text-xs font-black text-slate-500 uppercase tracking-wider">Họ và Tên</th>
                                <th className="text-left py-4 px-6 text-xs font-black text-slate-500 uppercase tracking-wider">Vào</th>
                                <th className="text-left py-4 px-6 text-xs font-black text-slate-500 uppercase tracking-wider">Ra</th>
                                <th className="text-left py-4 px-6 text-xs font-black text-slate-500 uppercase tracking-wider">Trạng thái</th>
                                <th className="text-left py-4 px-6 text-xs font-black text-slate-500 uppercase tracking-wider">Điểm</th>
                                <th className="text-right py-4 px-6 text-xs font-black text-slate-500 uppercase tracking-wider">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginatedAttendance.map((student) => (
                                <tr key={student.uid} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                                    <td className="py-5 px-6">
                                        <span className="text-sm font-bold text-indigo-600">{student.id}</span>
                                    </td>
                                    <td className="py-5 px-6">
                                        <span className="text-sm font-bold text-slate-900">{student.name}</span>
                                    </td>
                                    <td className="py-5 px-6">
                                        <span className="text-sm text-slate-600">{student.checkIn || '-'}</span>
                                    </td>
                                    <td className="py-5 px-6">
                                        <span className="text-sm text-slate-600">{student.checkOut || '-'}</span>
                                    </td>
                                    <td className="py-5 px-6">
                                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black ${student.status === 'Present' ? 'bg-emerald-100 text-emerald-700' :
                                                student.status === 'Late' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                                            }`}>
                                            {student.status === 'Present' && <CheckCircle2 className="w-3 h-3" />}
                                            {student.status === 'Late' && <AlertCircle className="w-3 h-3" />}
                                            {(student.status === 'Absent' || student.status === 'Registered') && <XCircle className="w-3 h-3" />}
                                            {student.status === 'Registered' ? 'Absent' : student.status}
                                        </span>
                                    </td>
                                    <td className="py-5 px-6">
                                        <span className="text-sm font-black text-slate-900">{student.score}</span>
                                    </td>
                                    <td className="py-5 px-6 text-right">
                                        {/* Manual Attendance Buttons */}
                                        <div className="flex items-center justify-end gap-2">
                                            <button onClick={() => handleQuickStatus(student.uid, 'Present')} className="p-2 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-500 hover:text-white transition-all" title="Có mặt"><UserCheck size={16} /></button>
                                            <button onClick={() => handleQuickStatus(student.uid, 'Late')} className="p-2 bg-yellow-50 text-yellow-600 rounded-lg hover:bg-yellow-500 hover:text-white transition-all" title="Muộn"><UserMinus size={16} /></button>
                                            <button onClick={() => handleQuickStatus(student.uid, 'Absent')} className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-500 hover:text-white transition-all" title="Vắng"><UserX size={16} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between mt-6 pt-6 border-t border-slate-200">
                    <div className="text-sm text-slate-600">
                        Showing <span className="font-bold">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
                        <span className="font-bold">{Math.min(currentPage * itemsPerPage, filteredAttendance.length)}</span> of{' '}
                        <span className="font-bold">{filteredAttendance.length}</span> students
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                            disabled={currentPage === 1}
                            className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </button>

                        {[...Array(totalPages)].map((_, i) => (
                            <button
                                key={i + 1}
                                onClick={() => setCurrentPage(i + 1)}
                                className={`w-10 h-10 rounded-lg font-bold text-sm transition-all ${currentPage === i + 1
                                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                    }`}
                            >
                                {i + 1}
                            </button>
                        ))}

                        <button
                            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                            disabled={currentPage === totalPages}
                            className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <ChevronRight className="w-4 h-4" />
                        </button>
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
                                <input
                                    placeholder="Ví dụ: STU-1234"
                                    className="w-full border border-slate-200 p-4 rounded-2xl focus:outline-none focus:border-indigo-500 bg-slate-50"
                                    value={newStudentId}
                                    onChange={e => setNewStudentId(e.target.value)}
                                />
                                <p className="text-xs text-slate-400 mt-2 font-medium">* Sinh viên phải có tài khoản trong hệ thống</p>
                            </div>
                        </div>
                        <div className="flex gap-4 mt-10">
                            <button onClick={handleAddStudent} className="flex-1 btn-primary py-4 rounded-2xl">Thêm Ngay</button>
                            <button onClick={() => setShowAddModal(false)} className="flex-1 btn-secondary py-4 rounded-2xl">Hủy bỏ</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminEventDetail;
