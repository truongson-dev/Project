import React, { useState, useEffect } from 'react';
import {
    Users,
    Search,
    Filter,
    FileDown,
    CheckCircle2,
    XCircle,
    Clock,
    MoreHorizontal,
    Mail,
    QrCode,
    Award,
    UserCheck,
    UserMinus,
    UserX,
    LogIn,
    RefreshCw
} from 'lucide-react';
import { api } from '../../utils/api';
import { exportToExcel } from '../../utils/exportUtils';
import { toast } from 'sonner';

/**
 * TRANG BẢNG ĐIỂM DANH (AttendanceTable)
 * Chức năng: Hiển thị danh sách tổng hợp sinh viên đã đăng ký hoặc điểm danh cho các sự kiện.
 */
const AttendanceTable = () => {
    // --- KHAI BÁO CÁC BIẾN QUẢN LÝ DỮ LIỆU (STATE) ---
    const [attendance, setAttendance] = useState([]);      // Lưu danh sách dữ liệu điểm danh cuối cùng
    const [events, setEvents] = useState([]);              // Lưu danh sách các sự kiện để lọc
    const [selectedEventId, setSelectedEventId] = useState('all'); // Lưu ID sự kiện đang được chọn
    const [searchTerm, setSearchTerm] = useState('');      // Chuỗi tìm kiếm tên hoặc MSSV
    const [loading, setLoading] = useState(true);          // Trạng thái đang tải từ Database
    const [users, setUsers] = useState({});                // Bộ nhớ tạm lưu thông tin sinh viên theo UID

    useEffect(() => {
        loadData();
    }, []);

    // --- HÀM TẢI DỮ LIỆU TỪ HỆ THỐNG ---
    const loadData = async () => {
        try {
            // Lấy đồng thời thông tin: Điểm danh, Sự kiện, User, và Đơn đăng ký
            const [attData, eventData, usersData, regData] = await Promise.all([
                api.getAttendance(),
                api.getEvents(),
                api.getAllUsers(),
                api.getAllRegistrations()
            ]);
            console.log("attData:", attData);
            // Chuyển danh sách users thành một Map/Object để tìm thông tin theo UID cực nhanh
            const userMap = {};
            usersData.forEach(u => userMap[u.uid] = u);
            setUsers(userMap);

            // --- QUÁ TRÌNH GỘP DỮ LIỆU ĐĂNG KÝ VÀ ĐIỂM DANH ---
            const mergedList = [];
            const processed = new Set(); // Dùng để theo dõi những sinh viên đã được xử lý (tránh trùng)

            // 1. Thêm những sinh viên ĐÃ CÓ lịch sử điểm danh thực tế
            attData.forEach(att => {
            const normalized = {
                ...att,
                userId: att.uid // chuẩn hóa lại
            };

            const key = `${normalized.eventId}_${normalized.userId}`;
            processed.add(key);
            mergedList.push(normalized);
            });


            // 2. Thêm những người mới chỉ ĐĂNG KÝ (chưa đi điểm danh)
            regData.forEach(reg => {
                const userId = reg.userId || reg.studentId;
                const key = `${reg.eventId}_${userId}`;
                if (!processed.has(key)) {
                    mergedList.push({
                        eventId: reg.eventId,
                        userId: userId,
                        status: 'Đã đăng ký', // Trạng thái này hiện màu xanh dương trên bảng
                        score: 0,
                        checkIn: '',
                        checkOut: ''
                    });
                    processed.add(key);
                }
            });

            // LỌC DỮ LIỆU: Bỏ qua các sinh viên ảo hoặc không có dữ liệu thật
            const finalAttendance = mergedList.filter(row => {
                const u = userMap[row.userId];
                return u && u.name && u.name !== 'Sinh viên';
            });

            setAttendance(finalAttendance);
            setEvents(eventData);
        } catch (error) {
            console.error("Lỗi khi tải dữ liệu:", error);
        } finally {
            setLoading(false);
        }
    };

    // --- HÀM THỰC HIỆN ĐIỂM DANH NHANH ---
    const handleQuickStatus = async (eventId, uid, newStatus) => {
        try {
            const now = new Date();
            // Lấy thời gian hiện tại chính xác
            const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
            const dateStr = now.toLocaleDateString('vi-VN');
            const fullTimeStr = `${dateStr}, ${timeStr}`;

            let updateData = {};
            const event = events.find(e => e.id === eventId);
            const points = event?.trainingPoints || 10;

            // Xử lý logic gán điểm và trạng thái theo tiếng Việt
            if (newStatus === 'Present') {
                updateData = { status: 'Present', score: points, checkIn: fullTimeStr };
            } else if (newStatus === 'Check-out') {
                updateData = { checkOut: fullTimeStr }; // Chỉ cập nhật giờ Ra về
            } else if (newStatus === 'Late') {
                updateData = { status: 'Late', score: Math.floor(points * 0.7), checkIn: fullTimeStr }; // Muộn thì trừ 30% điểm
            } else if (newStatus === 'Absent') {
                updateData = { status: 'Absent', score: 0, checkIn: '', checkOut: '' };
            }

            // Gửi cập nhật lên Database Firebase
            await api.markAttendance(eventId, uid, updateData);
            toast.success(`Đã cập nhật: ${newStatus === 'Check-out' ? 'Ra về' : 'Thành công'}`);
            loadData(); // Tải lại bảng ngay lập tức
        } catch (error) {
            console.error(error);
            toast.error('Lỗi khi cập nhật trạng thái');
        }
    };

    const handleExport = () => {
        const data = attendance.map(a => ({
            'MSSV': a.studentId,
            'Check-in': a.checkIn,
            'Trạng thái': a.status,
            'Điểm số': a.score
        }));
        exportToExcel(data, 'Danh_sach_diem_danh');
    };

    // --- LOGIC LỌC TÌM KIẾM ---
    const filteredAttendance = attendance.filter(row => {
        const user = users[row.userId] || {};
        const userName = user.name || '';
        const studentId = user.studentId || '';

        // Tìm sinh viên theo Tên hoặc theo Mã số sinh viên
        const matchesSearch = userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            studentId.toLowerCase().includes(searchTerm.toLowerCase());
        // Lọc theo sự kiện được chọn trong dropdown
        const matchesEvent = selectedEventId === 'all' || row.eventId === selectedEventId;

        return matchesSearch && matchesEvent;
    });

    if (loading) return <div className="p-8 text-center text-indigo-600 font-bold animate-pulse">Đang tải dữ liệu...</div>;

    return (
        <div className="space-y-8 animate-fade-up">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight">Chi tiết Điểm danh 📋</h1>
                    <p className="text-slate-500 font-medium mt-2">Theo dõi và cập nhật trạng thái tham gia của sinh viên theo từng sự kiện.</p>
                </div>
                <div className="flex gap-4">
                    <button className="btn-secondary">
                        <Mail className="w-5 h-5" />
                        <span className="hidden sm:inline">Gửi thông báo</span>
                    </button>
                    <button onClick={handleExport} className="btn-primary">
                        <FileDown className="w-5 h-5" />
                        <span>Xuất Excel</span>
                    </button>
                </div>
            </div>

            {/* Stats Summary */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                    { label: 'Tổng số lượt', value: attendance.length, icon: Users, color: 'text-indigo-600', bg: 'bg-indigo-50' },
                    { label: 'Đúng giờ', value: attendance.filter(a => a.status === 'on-time').length, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                    { label: 'Đi muộn', value: attendance.filter(a => a.status === 'late').length, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
                    { label: 'Điểm trung bình', value: '88.5%', icon: Award, color: 'text-sky-600', bg: 'bg-sky-50' },
                ].map((stat, i) => (
                    <div key={i} className="card-premium p-6">
                        <div className={`p-3 rounded-2xl ${stat.bg} w-fit mb-4`}>
                            <stat.icon className={`w-6 h-6 ${stat.color}`} />
                        </div>
                        <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest leading-none">{stat.label}</p>
                        <h3 className="text-2xl font-black text-slate-900 mt-2 tracking-tight">{stat.value}</h3>
                    </div>
                ))}
            </div>

            {/* Filter Bar */}
            <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1 relative group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Tìm theo tên sinh viên hoặc mã số..."
                        className="input-premium pl-12 h-14"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex gap-4">
                    <select
                        className="input-premium h-14 px-6 text-sm font-bold min-w-[240px] appearance-none bg-white border border-slate-200"
                        value={selectedEventId}
                        onChange={e => setSelectedEventId(e.target.value)}
                    >
                        <option value="all">Tất cả sự kiện</option>
                        {events.map(e => <option key={e.id} value={e.id}>{e.title}</option>)}
                    </select>
                    <button className="btn-secondary h-14">
                        <Filter className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Attendance List */}
            <div className="card-premium p-0 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-slate-50/50">
                                <th className="text-left py-4 px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Sinh viên</th>
                                <th className="text-left py-4 px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Sự kiện</th>
                                <th className="text-left py-4 px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Thời gian vào</th>
                                <th className="text-left py-4 px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Phương thức</th>
                                <th className="text-left py-4 px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Trạng thái</th>
                                <th className="text-right py-4 px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredAttendance.length > 0 ? filteredAttendance.map((row, i) => (
                                <tr key={i} className="group hover:bg-slate-50/30 transition-colors">
                                    <td className="py-5 px-8">
                                        <div className="flex items-center gap-4">
                                            <img
                                                src={users[row.userId]?.avatar || users[row.studentId]?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${row.userId || row.studentId}`}
                                                alt="Avatar"
                                                className="w-10 h-10 rounded-xl bg-slate-100"
                                            />
                                            <div>
                                                <p className="font-extrabold text-slate-900 leading-none">
                                                    {users[row.userId]?.name || users[row.studentId]?.name || 'Sinh viên'}
                                                </p>
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">
                                                    {users[row.userId]?.studentId || row.studentId || 'N/A'}
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-5 px-8">
                                        <p className="text-sm font-bold text-slate-600">{events.find(e => e.id === row.eventId)?.title || 'Không rõ sự kiện'}</p>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-0.5">
                                            ID: {row.eventId}
                                        </p>
                                    </td>
                                    <td className="py-5 px-8">
                                        <p className="text-sm font-extrabold text-slate-900">
                                            {row.checkIn ? (row.checkIn.includes(',') ? row.checkIn.split(',')[1] : row.checkIn) : '-'}
                                        </p>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-0.5">
                                            {row.checkIn ? (row.checkIn.includes(',') ? row.checkIn.split(',')[0] : '') : ''}
                                        </p>
                                    </td>
                                    <td className="py-5 px-8 text-center sm:text-left">
                                        <div className="inline-flex items-center gap-2 p-2 bg-indigo-50 rounded-xl text-indigo-600">
                                            <QrCode className="w-4 h-4" />
                                            <span className="text-[10px] font-black uppercase tracking-widest">Mobile QR</span>
                                        </div>
                                    </td>
                                    <td className="py-5 px-8">
                                        {(() => {
                                            const raw = (row.status || '').toString().trim().toLowerCase();

                                            let label = 'Vắng mặt';
                                            let style = 'bg-red-100 text-red-700';

                                            if (raw === 'đã đăng ký' || raw === 'registered') {
                                            label = 'Đã đăng ký';
                                            style = 'bg-indigo-100 text-indigo-700';
                                            }
                                            else if (raw === 'đi muộn' || raw === 'late') {
                                            label = 'Đến muộn';
                                            style = 'bg-amber-100 text-amber-700';
                                            }
                                            else if (
                                            raw === 'có mặt' ||
                                            raw === 'present' ||
                                            raw === 'on-time'
                                            ) {
                                            label = 'Đã tham gia';
                                            style = 'bg-emerald-100 text-emerald-700';
                                            }

                                            return (
                                            <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${style}`}>
                                                {label}
                                            </span>
                                            );
                                        })()}
                                        </td>


                                    <td className="py-5 px-8">
                                        <div className="flex items-center justify-end gap-2">
                                            <button
                                                onClick={() => handleQuickStatus(row.eventId, row.userId, 'Present')}
                                                className="p-2 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-500 hover:text-white transition-all"
                                                title="Vào"
                                            >
                                                <UserCheck size={16} />
                                            </button>
                                            <button
                                                onClick={() => handleQuickStatus(row.eventId, row.userId, 'Check-out')}
                                                className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-500 hover:text-white transition-all"
                                                title="Ra"
                                            >
                                                <LogIn size={16} className="rotate-180" />
                                            </button>
                                            <button
                                                onClick={() => handleQuickStatus(row.eventId, row.userId, 'Late')}
                                                className="p-2 bg-yellow-50 text-yellow-600 rounded-lg hover:bg-yellow-500 hover:text-white transition-all"
                                                title="Muộn"
                                            >
                                                <UserMinus size={16} />
                                            </button>
                                            <button
                                                onClick={() => handleQuickStatus(row.eventId, row.userId, 'Absent')}
                                                className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-500 hover:text-white transition-all"
                                                title="Vắng"
                                            >
                                                <UserX size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="6" className="py-10 text-center text-slate-400 font-bold">Chưa có dữ liệu điểm danh.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AttendanceTable;
