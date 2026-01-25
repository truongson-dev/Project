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
    const [event, setEvent] = useState(null);               // Chứa toàn bộ thông tin về sự kiện
    const [attendanceList, setAttendanceList] = useState([]); // Danh sách sinh viên đi học/đăng ký của sự kiện này
    const [loading, setLoading] = useState(true);            // Hiển thị vòng xoay khi đang tải dữ liệu
    const [searchTerm, setSearchTerm] = useState('');       // Nội dung tìm kiếm tên hoặc MSSV
    const [statusFilter, setStatusFilter] = useState('all'); // Lưu lựa chọn lọc theo trạng thái
    const [currentPage, setCurrentPage] = useState(1);       // Quản lý số trang hiển thị

    // --- CÁC BIẾN PHỤC VỤ CHỈNH SỬA ---
    const [isEditing, setIsEditing] = useState(false);      // Đang bật/tắt chế độ sửa thông tin
    const [editForm, setEditForm] = useState({});            // Lưu các thay đổi tạm thời của form
    const [usersMap, setUsersMap] = useState({});           // Map dùng tra cứu thông tin sinh viên nhanh chóng

    const itemsPerPage = 8;

    useEffect(() => {
        loadData();
    }, [eventId]);

    const loadData = async () => {
        setLoading(true);
        try {
            const events = await api.getEvents();
            const foundEvent = events.find(e => e.id === eventId);
            if (!foundEvent) {
                toast.error("Không tìm thấy sự kiện");
                navigate("/admin/events");
                return;
            }
            setEvent(foundEvent);
            setEditForm(foundEvent);

            const allUsers = await api.getAllUsers();
            const uMap = {};
            allUsers.forEach(u => {
                if (u.uid) {
                    uMap[u.uid] = u;
                }

            });
            setUsersMap(uMap);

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

                // Trả về một object sinh viên hoàn chỉnh với trạng thái tiếng Việt
                return {
                    uid: uid,
                    id: userInfo.studentId || 'N/A',
                    name: attRecord?.name || userInfo.name || 'Unknown',
                    email: userInfo.email || '',
                    checkIn: attRecord?.checkIn || '',
                    checkOut: attRecord?.checkOut || '',
                    // Chuyển đổi mã trạng thái sang tiếng Việt linh hoạt cho giao diện
                    status: attRecord?.status === 'on-time' || attRecord?.status === 'Present' || attRecord?.status === 'Có mặt' ? 'Có mặt' :
                        attRecord?.status === 'late' || attRecord?.status === 'Late' || attRecord?.status === 'Đi muộn' ? 'Đi muộn' :
                            attRecord?.status === 'Registered' || attRecord?.status === 'Đã đăng ký' ? 'Đã đăng ký' : 'Vắng mặt',
                    score: attRecord?.score || 0
                };
            }).filter(student => student.name !== 'Sinh viên' && student.name !== 'Chưa biết');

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

    // --- HÀM TỔNG HỢP CÔNG TÁC ĐIỂM DANH (CHO BIỂU ĐỒ) ---
    const getAttendanceSummary = () => {
        const total = attendanceList.length;
        const present = attendanceList.filter(s => s.status === 'Có mặt' || s.status === 'Present').length;
        const late = attendanceList.filter(s => s.status === 'Đi muộn' || s.status === 'Late').length;
        const absent = attendanceList.filter(s => s.status === 'Vắng mặt' || s.status === 'Absent' || s.status === 'Đã đăng ký').length;

        return {
            total, present, late, absent,
            // Tính toán tỷ lệ phần trăm tương ứng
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
                <div className="flex gap-3">
                    {isEditing ? (
                        <>
                            <button onClick={handleSaveEvent} className="btn-primary flex items-center gap-2">
                                <Save size={18} /> Lưu Thay Đổi
                            </button>
                            <button onClick={() => { setIsEditing(false); setEditForm(event); }} className="btn-secondary">
                                Hủy
                            </button>
                        </>
                    ) : (
                        <button onClick={() => setIsEditing(true)} className="btn-primary flex items-center gap-2 bg-indigo-600">
                            <Edit2 size={18} /> Chỉnh sửa sự kiện
                        </button>
                    )}
                </div>
            </div>

            {/* Info & Summary Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Event Information Card */}
                <div className="card-premium">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-black text-slate-900">Thông tin Sự kiện</h2>
                    </div>

                    <div className="space-y-5">
                        <div>
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tiêu đề:</label>
                            {isEditing ? (
                                <input
                                    className="w-full mt-1 p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                                    value={editForm.title}
                                    onChange={e => setEditForm({ ...editForm, title: e.target.value })}
                                />
                            ) : (
                                <p className="text-lg font-bold text-slate-800 mt-1">{event.title}</p>
                            )}
                        </div>

                        <div>
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mô tả:</label>
                            {isEditing ? (
                                <textarea
                                    className="w-full mt-1 p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none min-h-[100px]"
                                    value={editForm.description}
                                    onChange={e => setEditForm({ ...editForm, description: e.target.value })}
                                />
                            ) : (
                                <p className="text-sm text-slate-600 mt-1 leading-relaxed">{event.description || 'Không có mô tả chi tiết.'}</p>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Địa điểm:</label>
                                {isEditing ? (
                                    <input
                                        className="w-full mt-1 p-3 bg-slate-50 border border-slate-200 rounded-xl"
                                        value={editForm.location}
                                        onChange={e => setEditForm({ ...editForm, location: e.target.value })}
                                    />
                                ) : (
                                    <div className="flex items-center gap-2 mt-1">
                                        <MapPin className="w-4 h-4 text-indigo-500" />
                                        <p className="text-sm font-bold text-slate-700">{event.location}</p>
                                    </div>
                                )}
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Điểm rèn luyện:</label>
                                {isEditing ? (
                                    <input
                                        type="number"
                                        className="w-full mt-1 p-3 bg-slate-50 border border-slate-200 rounded-xl"
                                        value={editForm.trainingPoints}
                                        onChange={e => setEditForm({ ...editForm, trainingPoints: parseInt(e.target.value) })}
                                    />
                                ) : (
                                    <div className="flex items-center gap-2 mt-1">
                                        <Award className="w-4 h-4 text-amber-500" />
                                        <p className="text-sm font-bold text-slate-700">{event.trainingPoints || 10} điểm</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div>
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Thời gian:</label>
                            {isEditing ? (
                                <input
                                    placeholder="YYYY-MM-DD HH:mm"
                                    className="w-full mt-1 p-3 bg-slate-50 border border-slate-200 rounded-xl"
                                    value={editForm.startTime}
                                    onChange={e => setEditForm({ ...editForm, startTime: e.target.value })}
                                />
                            ) : (
                                <div className="flex items-center gap-2 mt-1">
                                    <Clock className="w-4 h-4 text-indigo-500" />
                                    <p className="text-sm font-bold text-slate-700">{event.startTime}</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Attendance Summary Card */}
                <div className="card-premium">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-black text-slate-900">Thống kê Tham gia</h2>
                        <button onClick={loadData} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><RefreshCw size={16} /></button>
                    </div>

                    <div className="space-y-4">
                        <div className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl border border-slate-100">
                            <span className="text-sm font-bold text-slate-600">Tổng lượt tham gia:</span>
                            <span className="text-3xl font-black text-slate-900">{summary.total}</span>
                        </div>

                        <div className="grid grid-cols-1 gap-3">
                            <div className="flex justify-between items-center px-4 py-2">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                                    <span className="text-sm font-bold text-slate-600">Có mặt:</span>
                                </div>
                                <span className="text-lg font-black text-emerald-600">{summary.present} ({summary.presentPercent}%)</span>
                            </div>

                            <div className="flex justify-between items-center px-4 py-2">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                                    <span className="text-sm font-bold text-slate-600">Đi muộn:</span>
                                </div>
                                <span className="text-lg font-black text-yellow-600">{summary.late} ({summary.latePercent}%)</span>
                            </div>

                            <div className="flex justify-between items-center px-4 py-2">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                                    <span className="text-sm font-bold text-slate-600">Vắng:</span>
                                </div>
                                <span className="text-lg font-black text-red-600">{summary.absent} ({summary.absentPercent}%)</span>
                            </div>
                        </div>

                        <div className="mt-6">
                            <div className="h-4 bg-slate-100 rounded-full overflow-hidden flex">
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
                <div className="flex items-center justify-between mb-8">
                    <h2 className="text-xl font-black text-slate-900">Danh sách tham gia</h2>
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Tìm kiếm sinh viên..."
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

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-slate-200">
                                <th className="text-left py-4 px-6 text-xs font-black text-slate-500 uppercase tracking-wider">MSSV</th>
                                <th className="text-left py-4 px-6 text-xs font-black text-slate-500 uppercase tracking-wider">Họ và Tên</th>
                                <th className="text-left py-4 px-6 text-xs font-black text-slate-500 uppercase tracking-wider">Vào</th>
                                <th className="text-left py-4 px-6 text-xs font-black text-slate-500 uppercase tracking-wider">Ra</th>
                                <th className="text-left py-4 px-6 text-xs font-black text-slate-500 uppercase tracking-wider">Trạng thái</th>
                                <th className="text-left py-4 px-6 text-xs font-black text-slate-500 uppercase tracking-wider">Điểm cộng</th>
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
                                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black ${student.status === 'Có mặt' || student.status === 'Present' ? 'bg-emerald-100 text-emerald-700' :
                                            student.status === 'Đi muộn' || student.status === 'Late' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                                            }`}>
                                            {student.status === 'Có mặt' || student.status === 'Present' ? 'Đã tham gia' : student.status === 'Đi muộn' || student.status === 'Late' ? 'Đến muộn' : 'Vắng mặt'}
                                        </span>
                                    </td>
                                    <td className="py-5 px-6">
                                        <span className="text-sm font-black text-slate-900">+{student.score}đ</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between mt-6 pt-6 border-t border-slate-200">
                    <div className="text-sm text-slate-600 font-medium">
                        Hiển thị <span className="font-bold">{(currentPage - 1) * itemsPerPage + 1}</span> đến{' '}
                        <span className="font-bold">{Math.min(currentPage * itemsPerPage, filteredAttendance.length)}</span> trong số{' '}
                        <span className="font-bold">{filteredAttendance.length}</span> sinh viên
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                            disabled={currentPage === 1}
                            className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-30"
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                            disabled={currentPage === totalPages}
                            className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-30"
                        >
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminEventDetail;
