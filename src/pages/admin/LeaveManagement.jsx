import React, { useState, useEffect } from 'react';
import {
    FileText,
    CheckCircle,
    XCircle,
    Clock,
    Search,
    Filter,
    Calendar,
    User,
    ChevronLeft,
    ChevronRight,
    AlertCircle,
    Mail,
    Check,
    X
} from 'lucide-react';
import { api } from '../../utils/api';
import { toast } from 'sonner';

const AdminLeaveManagement = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 8;

    useEffect(() => {
        loadRequests();
    }, []);

    const loadRequests = async () => {
        setLoading(true);
        try {
            const allRequests = await api.getLeaveRequests();
            // Sort by date created (newest first)
            allRequests.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            setRequests(allRequests);
        } catch (error) {
            console.error("Error loading requests:", error);
            toast.error("Không thể tải danh sách đơn xin phép.");
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateStatus = async (id, newStatus) => {
        try {
            await api.updateLeaveRequest(id, { status: newStatus });
            toast.success(`Đã ${newStatus === 'approved' ? 'duyệt' : 'từ chối'} đơn xin phép.`);
            loadRequests();
        } catch (error) {
            console.error("Error updating request:", error);
            toast.error("Có lỗi xảy ra khi cập nhật trạng thái.");
        }
    };

    const filteredRequests = requests.filter(req => {
        const matchesSearch =
            req.studentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            req.studentId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            req.title?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || req.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const totalPages = Math.ceil(filteredRequests.length / itemsPerPage);
    const paginatedRequests = filteredRequests.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const getStatusStyles = (status) => {
        switch (status) {
            case 'approved':
                return 'bg-emerald-50 text-emerald-700 border-emerald-100';
            case 'rejected':
                return 'bg-red-50 text-red-700 border-red-100';
            default:
                return 'bg-amber-50 text-amber-700 border-amber-100';
        }
    };

    const getLeaveTypeName = (type) => {
        const types = {
            'reason_illness': 'Sức khỏe / Ốm đau',
            'reason_personal': 'Việc cá nhân',
            'reason_family': 'Việc gia đình',
            'reason_other': 'Lý do khác'
        };
        return types[type] || type;
    };

    return (
        <div className="space-y-8 animate-fade-up max-w-[1600px] mx-auto pb-12">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight">Duyệt đơn xin phép</h1>
                    <p className="text-slate-500 font-medium mt-2">Quản lý và phê duyệt các yêu cầu vắng mặt từ sinh viên.</p>
                </div>
            </div>

            {/* Stats Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="card-premium flex items-center gap-6">
                    <div className="p-4 bg-amber-50 text-amber-600 rounded-lg">
                        <Clock className="w-8 h-8" />
                    </div>
                    <div>
                        <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Đang chờ duyệt</p>
                        <h3 className="text-3xl font-black text-slate-900 mt-1">
                            {requests.filter(r => r.status === 'pending').length}
                        </h3>
                    </div>
                </div>
                <div className="card-premium flex items-center gap-6">
                    <div className="p-4 bg-emerald-50 text-emerald-600 rounded-lg">
                        <CheckCircle className="w-8 h-8" />
                    </div>
                    <div>
                        <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Đã phê duyệt</p>
                        <h3 className="text-3xl font-black text-slate-900 mt-1">
                            {requests.filter(r => r.status === 'approved').length}
                        </h3>
                    </div>
                </div>
                <div className="card-premium flex items-center gap-6">
                    <div className="p-4 bg-red-50 text-red-600 rounded-lg">
                        <XCircle className="w-8 h-8" />
                    </div>
                    <div>
                        <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Đã từ chối</p>
                        <h3 className="text-3xl font-black text-slate-900 mt-1">
                            {requests.filter(r => r.status === 'rejected').length}
                        </h3>
                    </div>
                </div>
            </div>

            <div className="card-premium !p-0">
                {/* Search & Filter Header */}
                <div className="p-8 border-b border-slate-100">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="relative group flex-1 max-w-xl">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                            <input
                                type="text"
                                placeholder="Tìm theo tên sinh viên, MSSV hoặc tiêu đề đơn..."
                                className="pl-12 pr-6 py-3 border border-slate-200 rounded-lg text-sm w-full focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all bg-slate-50 focus:bg-white"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div className="flex border border-slate-200 rounded-lg overflow-hidden shrink-0">
                            {['all', 'pending', 'approved', 'rejected'].map((s) => (
                                <button
                                    key={s}
                                    onClick={() => setStatusFilter(s)}
                                    className={`px-6 py-3 text-sm font-bold transition-all border-r last:border-r-0 ${statusFilter === s
                                            ? 'bg-indigo-600 text-white'
                                            : 'bg-white text-slate-600 hover:bg-slate-50'
                                        }`}
                                >
                                    {s === 'all' ? 'Tất cả' : s === 'pending' ? 'Chờ duyệt' : s === 'approved' ? 'Đã duyệt' : 'Đã từ chối'}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Table Content */}
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-slate-50/50">
                            <tr>
                                <th className="text-left py-5 px-8 text-xs font-black text-slate-400 uppercase tracking-widest">Sinh viên</th>
                                <th className="text-left py-5 px-6 text-xs font-black text-slate-400 uppercase tracking-widest">Chi tiết đơn xin</th>
                                <th className="text-left py-5 px-6 text-xs font-black text-slate-400 uppercase tracking-widest text-center">Ngày vắng</th>
                                <th className="text-left py-5 px-6 text-xs font-black text-slate-400 uppercase tracking-widest text-center">Ngày gửi</th>
                                <th className="text-left py-5 px-6 text-xs font-black text-slate-400 uppercase tracking-widest">Trạng thái</th>
                                <th className="text-center py-5 px-8 text-xs font-black text-slate-400 uppercase tracking-widest">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                Array(5).fill(0).map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td colSpan="6" className="py-8 px-8"><div className="h-8 bg-slate-100 rounded-lg w-full"></div></td>
                                    </tr>
                                ))
                            ) : paginatedRequests.length > 0 ? (
                                paginatedRequests.map((req) => (
                                    <tr key={req.id} className="hover:bg-slate-50/30 transition-colors">
                                        <td className="py-6 px-8 min-w-[280px]">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600 shrink-0">
                                                    <User className="w-6 h-6" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-black text-slate-900">{req.studentName}</p>
                                                    <p className="text-xs text-indigo-600 font-bold">{req.studentId}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-6 px-6">
                                            <div className="max-w-md">
                                                <p className="text-sm font-bold text-slate-900 line-clamp-1">{req.title}</p>
                                                <p className="text-xs text-slate-500 mt-1 font-medium">{getLeaveTypeName(req.type)}</p>
                                                <p className="text-sm text-slate-600 mt-2 line-clamp-2 italic leading-relaxed">
                                                    "{req.reason}"
                                                </p>
                                            </div>
                                        </td>
                                        <td className="py-6 px-6 text-center shrink-0">
                                            <div className="inline-flex flex-col items-center p-2 bg-slate-50 rounded-lg border border-slate-100 min-w-[100px]">
                                                <Calendar className="w-4 h-4 text-slate-400 mb-1" />
                                                <span className="text-sm font-black text-slate-900">{req.date}</span>
                                            </div>
                                        </td>
                                        <td className="py-6 px-6 text-center">
                                            <span className="text-xs font-bold text-slate-400">{req.createdAt?.split('T')[0]}</span>
                                        </td>
                                        <td className="py-6 px-6">
                                            <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest border ${getStatusStyles(req.status)} uppercase`}>
                                                {req.status === 'pending' ? <Clock className="w-4 h-4" /> : req.status === 'approved' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                                                {req.status === 'pending' ? 'Chờ duyệt' : req.status === 'approved' ? 'Đã duyệt' : 'Từ chối'}
                                            </span>
                                        </td>
                                        <td className="py-6 px-8">
                                            <div className="flex items-center justify-center gap-3">
                                                {req.status === 'pending' ? (
                                                    <>
                                                        <button
                                                            onClick={() => handleUpdateStatus(req.id, 'approved')}
                                                            className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-lg font-bold text-xs shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition-all uppercase tracking-wider"
                                                        >
                                                            <Check className="w-4 h-4" />
                                                            Duyệt
                                                        </button>
                                                        <button
                                                            onClick={() => handleUpdateStatus(req.id, 'rejected')}
                                                            className="flex items-center gap-2 px-5 py-2.5 bg-white border border-red-200 text-red-600 rounded-lg font-bold text-xs hover:bg-red-50 transition-all uppercase tracking-wider"
                                                        >
                                                            <X className="w-4 h-4" />
                                                            Từ chối
                                                        </button>
                                                    </>
                                                ) : (
                                                    <button
                                                        onClick={() => handleUpdateStatus(req.id, 'pending')}
                                                        className="text-xs font-bold text-slate-400 hover:text-indigo-600 transition-colors uppercase tracking-widest"
                                                    >
                                                        Hoàn tác trạng thái
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="py-20 px-8 text-center bg-slate-50/50">
                                        <div className="flex flex-col items-center">
                                            <div className="w-16 h-16 bg-white border border-slate-200 rounded-full flex items-center justify-center mb-4 text-slate-300">
                                                <FileText className="w-8 h-8" />
                                            </div>
                                            <p className="text-slate-500 font-bold">Không có đơn xin phép nào phù hợp.</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="p-8 border-t border-slate-100 flex items-center justify-between">
                    <div className="text-sm font-medium text-slate-500">
                        Hiển thị <span className="text-slate-900 font-black">{(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, filteredRequests.length)}</span> trên {filteredRequests.length}
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                            disabled={currentPage === 1}
                            className="p-3 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-30"
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        {[...Array(totalPages)].map((_, i) => {
                            const pageNum = i + 1;
                            // Show max 5 pages
                            if (Math.abs(currentPage - pageNum) > 2 && pageNum !== 1 && pageNum !== totalPages) return null;
                            return (
                                <button
                                    key={pageNum}
                                    onClick={() => setCurrentPage(pageNum)}
                                    className={`w-12 h-12 rounded-lg font-black text-sm transition-all ${currentPage === pageNum
                                            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200'
                                            : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                                        }`}
                                >
                                    {pageNum}
                                </button>
                            );
                        })}
                        <button
                            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                            disabled={currentPage === totalPages}
                            className="p-3 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-30"
                        >
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminLeaveManagement;
