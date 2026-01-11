import React, { useState, useEffect } from 'react';
import {
    FileText,
    Send,
    Clock,
    CheckCircle,
    AlertCircle,
    ChevronRight,
    Plus,
    Calendar,
    Paperclip
} from 'lucide-react';
import { firebaseService } from '../../services/firebase';
import { useAuth } from '../../auth/AuthContext';
import { toast } from 'sonner';

const LeaveRequest = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        reason: '',
        date: '',
        type: 'reason_illness' // illness (ốm), personal (cá nhân), family (gia đình)
    });
    const { user } = useAuth();

    // Tải danh sách đơn xin nghỉ khi component mount
    useEffect(() => {
        loadRequests();
    }, []);

    // Hàm lấy danh sách đơn từ Firebase
    const loadRequests = async () => {
        setLoading(true);
        try {
            const data = await firebaseService.getLeaveRequests();
            setRequests(data);
        } catch (error) {
            console.error("Lỗi khi tải đơn xin nghỉ:", error);
        }
        setLoading(false);
    };

    // Hàm xử lý gửi đơn mới lên Firebase
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await firebaseService.submitLeaveRequest({
                ...formData,
                studentName: user?.name || "N/A",
                studentId: user?.studentId || user?.uid || "N/A",
                status: 'pending'
            });
            toast.success('Gửi đơn xin phép thành công!');
            setShowForm(false);
            loadRequests(); // Tải lại danh sách
            setFormData({ title: '', reason: '', date: '', type: 'reason_illness' });
        } catch (error) {
            toast.error('Gửi đơn thất bại: ' + error.message);
        }
    };

    return (
        <div className="space-y-8 animate-fade-up">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight">Xin phép Vắng mặt</h1>
                    <p className="text-slate-500 font-medium mt-2">Gửi đơn xin phép và theo dõi phản hồi từ giảng viên.</p>
                </div>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="btn-primary"
                >
                    {showForm ? <ChevronRight className="w-5 h-5 rotate-90" /> : <Plus className="w-5 h-5" />}
                    <span>Tạo đơn mới</span>
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Left: Form */}
                <div className={`lg:col-span-1 space-y-6 transition-all duration-500 ${showForm ? 'opacity-100 translate-y-0' : 'opacity-50 blur-sm pointer-events-none'}`}>
                    <div className="card-premium p-8 sticky top-24">
                        <h3 className="text-xl font-black text-slate-900 tracking-tight mb-8">Nội dung đơn xin</h3>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Tiêu đề</label>
                                <input
                                    type="text"
                                    placeholder="Ví dụ: Nghỉ học hội thảo AI"
                                    className="input-premium py-3"
                                    required
                                    value={formData.title}
                                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Lý do</label>
                                <select
                                    className="input-premium py-3 text-sm font-bold appearance-none bg-slate-50"
                                    value={formData.type}
                                    onChange={e => setFormData({ ...formData, type: e.target.value })}
                                >
                                    <option value="reason_illness">Sức khỏe / Ốm đau</option>
                                    <option value="reason_personal">Việc cá nhân đột xuất</option>
                                    <option value="reason_family">Việc gia đình</option>
                                    <option value="reason_other">Lý do khác</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Ngày vắng</label>
                                <input
                                    type="date"
                                    className="input-premium py-3"
                                    required
                                    value={formData.date}
                                    onChange={e => setFormData({ ...formData, date: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Chi tiết lý do</label>
                                <textarea
                                    rows="4"
                                    placeholder="Mô tả chi tiết lý do vắng mặt..."
                                    className="input-premium py-4 resize-none"
                                    required
                                    value={formData.reason}
                                    onChange={e => setFormData({ ...formData, reason: e.target.value })}
                                ></textarea>
                            </div>
                            <button type="button" className="w-full flex items-center justify-center gap-2 text-slate-400 border-2 border-dashed border-slate-200 p-4 rounded-2xl hover:bg-slate-50 transition-all group">
                                <Paperclip className="w-5 h-5 group-hover:text-indigo-600" />
                                <span className="text-sm font-bold">Đính kèm minh chứng (Ảnh/PDF)</span>
                            </button>
                            <button type="submit" className="btn-primary w-full py-4 rounded-2xl">
                                <Send className="w-5 h-5" />
                                <span>Gửi yêu cầu vắng</span>
                            </button>
                        </form>
                    </div>
                </div>

                {/* Right: History List */}
                <div className="lg:col-span-2 space-y-6">
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">Đơn đã gửi</h3>
                    {loading ? (
                        <div className="space-y-4 animate-pulse">
                            {[1, 2, 3].map(i => <div key={i} className="h-24 bg-slate-100 rounded-2xl"></div>)}
                        </div>
                    ) : requests.length > 0 ? (
                        <div className="space-y-4">
                            {requests.map((req) => (
                                <div key={req.id} className="card-premium p-6 group hover:border-indigo-200">
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                        <div className="flex items-start gap-5">
                                            <div className={`p-4 rounded-2xl ${req.status === 'pending' ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'
                                                }`}>
                                                <FileText className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-slate-900 text-lg group-hover:text-indigo-600 transition-colors">{req.title}</h4>
                                                <div className="flex items-center gap-4 mt-2 text-slate-500 text-xs font-bold uppercase tracking-tight">
                                                    <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> {req.date}</span>
                                                    <span className="flex items-center gap-1.5">
                                                        <Clock className="w-3.5 h-3.5" />
                                                        Gửi ngày: {req.createdAt?.toDate ? req.createdAt.toDate().toLocaleDateString() : req.createdAt}
                                                    </span>
                                                </div>
                                                <p className="mt-3 text-slate-600 text-sm line-clamp-1 italic">"{req.reason}"</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <div className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 ${req.status === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                                                }`}>
                                                {req.status === 'pending' ? <Clock3 className="w-3.5 h-3.5" /> : <CheckCircle className="w-3.5 h-3.5" />}
                                                {req.status === 'pending' ? 'Đang chờ' : 'Đã duyệt'}
                                            </div>
                                            <button className="p-3 bg-slate-50 rounded-xl text-slate-400 hover:text-indigo-600 transition-colors">
                                                <ChevronRight className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="card-premium p-20 flex flex-col items-center justify-center text-center">
                            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-6">
                                <AlertCircle className="w-10 h-10 text-slate-300" />
                            </div>
                            <p className="text-slate-400 font-bold">Bạn chưa tạo đơn xin vắng nào.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default LeaveRequest;
