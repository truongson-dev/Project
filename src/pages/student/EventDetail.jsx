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
    ChevronRight
} from 'lucide-react';
import { api } from '../../utils/api';
import { toast } from 'sonner';
import { ref, get } from "firebase/database";
import { rtdb } from "../../services/firebase";

const EventDetail = () => {
    const { eventId } = useParams();
    const navigate = useNavigate();
    const [event, setEvent] = useState(null);
    const [attendanceList, setAttendanceList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 4;

    useEffect(() => {
        loadEventDetails();
    }, [eventId]);


const loadEventDetails = async () => {
  try {
    const events = await api.getEvents();
    const foundEvent = events.find(e => e.id === eventId);

    if (!foundEvent) {
      toast.error("Không tìm thấy sự kiện");
      navigate("/student/events");
      return;
    }

    setEvent(foundEvent);

    // load users trước
    const usersSnap = await get(ref(rtdb, 'users'));
    const usersMap = usersSnap.exists() ? usersSnap.val() : {};

    // load attendance
    const snap = await get(ref(rtdb, `attendance/${eventId}`));

    if (snap.exists()) {
      const data = snap.val();

      const list = Object.entries(data).map(([uid, item]) => {
        const user = usersMap[uid];

        return {
          uid,
          id: user?.studentId || "N/A",
          name: user?.name || "Unknown",
          checkIn: item.checkIn || "-",
          checkOut: item.checkOut || "-",
          status: item.status || "Absent",
          score: item.score ?? 0
        };
      });

      setAttendanceList(list);
    } else {
      setAttendanceList([]);
    }

  } catch (err) {
    console.error("LOAD ERROR:", err);
    toast.error("Lỗi tải dữ liệu");
  } finally {
    setLoading(false);
  }
};




    // const generateMockAttendance = (event) => {
    //     const mockStudents = [
    //         { id: 'STU-1001', name: 'John Smith', checkIn: '08:55', checkOut: '10:58', status: 'Present', score: '10/10' },
    //         { id: 'STU-1002', name: 'Emily Johnson', checkIn: '09:15', checkOut: '10:45', status: 'Late', score: '8/10' },
    //         { id: 'STU-1003', name: 'Michael Brown', checkIn: '-', checkOut: '-', status: 'Absent', score: '0/10' },
    //         { id: 'STU-1004', name: 'Sarah Davis', checkIn: '09:05', checkOut: '10:30', status: 'Present', score: '9/10' },
    //         { id: 'STU-1005', name: 'David Wilson', checkIn: '08:50', checkOut: '10:55', status: 'Present', score: '10/10' },
    //         { id: 'STU-1006', name: 'Lisa Anderson', checkIn: '09:20', checkOut: '10:40', status: 'Late', score: '7/10' },
    //         { id: 'STU-1007', name: 'James Taylor', checkIn: '09:00', checkOut: '10:50', status: 'Present', score: '10/10' },
    //         { id: 'STU-1008', name: 'Maria Garcia', checkIn: '-', checkOut: '-', status: 'Absent', score: '0/10' },
    //     ];
    //     setAttendanceList(mockStudents);
    // };

    // Calculate attendance summary
    const getAttendanceSummary = () => {
        const total = attendanceList.length;
        const present = attendanceList.filter(s => s.status === 'Present').length;
        const late = attendanceList.filter(s => s.status === 'Late').length;
        const absent = attendanceList.filter(s => s.status === 'Absent').length;

        return {
            total,
            present,
            late,
            absent,
            presentPercent: total > 0 ? Math.round((present / total) * 100) : 0,
            latePercent: total > 0 ? Math.round((late / total) * 100) : 0,
            absentPercent: total > 0 ? Math.round((absent / total) * 100) : 0
        };
    };

    // Filter and search
    const filteredAttendance = attendanceList.filter(student => {
    const matchesSearch =
        (student.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (student.id || "").toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
        statusFilter === 'all' ||
        student.status.toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
    });

    // Pagination
    const totalPages = Math.ceil(filteredAttendance.length / itemsPerPage);
    const paginatedAttendance = filteredAttendance.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const summary = getAttendanceSummary();

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    if (!event) {
        return (
            <div className="text-center py-20">
                <h2 className="text-2xl font-bold text-slate-900">Không tìm thấy sự kiện</h2>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fade-up">
            {/* Header with Back Button */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate('/student/events')}
                    className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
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

            {/* Top Row - Event Information and Attendance Summary Side by Side */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Event Information Card */}
                <div className="card-premium">
                    <h2 className="text-xl font-black text-slate-900 mb-6">Event Information</h2>

                    <div className="space-y-4">
                        <div>
                            <label className="text-xs font-black text-slate-400 uppercase tracking-wider">Description:</label>
                            <p className="text-sm text-slate-700 mt-1 leading-relaxed">
                                {event.description || 'Advanced concepts in machine learning including deep learning architectures, reinforcement learning, and unsupervised techniques.'}
                            </p>
                        </div>

                        <div>
                            <label className="text-xs font-black text-slate-400 uppercase tracking-wider">Location:</label>
                            <div className="flex items-center gap-2 mt-1">
                                <MapPin className="w-4 h-4 text-indigo-500" />
                                <p className="text-sm font-bold text-slate-700">{event.location}</p>
                            </div>
                        </div>

                        

                        <div>
                            <label className="text-xs font-black text-slate-400 uppercase tracking-wider">Check-in Method:</label>
                            <div className="flex items-center gap-2 mt-1">
                                <QrCode className="w-4 h-4 text-indigo-500" />
                                <p className="text-sm font-bold text-slate-700">QR Code</p>
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-black text-slate-400 uppercase tracking-wider">Status:</label>
                            <div className="mt-1">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-700">
                                    <CheckCircle2 className="w-3 h-3" />
                                    Completed
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Attendance Summary Card */}
                <div className="card-premium">
                    <h2 className="text-xl font-black text-slate-900 mb-6">Attendance Summary</h2>

                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <span className="text-sm font-bold text-slate-600">Total Registered:</span>
                            <span className="text-2xl font-black text-slate-900">{summary.total}</span>
                        </div>

                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                                    <span className="text-sm font-bold text-slate-600">Present:</span>
                                </div>
                                <span className="text-lg font-black text-emerald-600">{summary.present} ({summary.presentPercent}%)</span>
                            </div>

                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                                    <span className="text-sm font-bold text-slate-600">Late Arrivals:</span>
                                </div>
                                <span className="text-lg font-black text-yellow-600">{summary.late} ({summary.latePercent}%)</span>
                            </div>

                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                                    <span className="text-sm font-bold text-slate-600">Absent:</span>
                                </div>
                                <span className="text-lg font-black text-red-600">{summary.absent} ({summary.absentPercent}%)</span>
                            </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="mt-6">
                            <div className="h-3 bg-slate-100 rounded-full overflow-hidden flex">
                                <div
                                    className="bg-emerald-500 transition-all duration-500"
                                    style={{ width: `${summary.presentPercent}%` }}
                                ></div>
                                <div
                                    className="bg-yellow-500 transition-all duration-500"
                                    style={{ width: `${summary.latePercent}%` }}
                                ></div>
                                <div
                                    className="bg-red-500 transition-all duration-500"
                                    style={{ width: `${summary.absentPercent}%` }}
                                ></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Row - Attendance List (Full Width) */}
            <div className="card-premium">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-black text-slate-900">Attendance List</h2>
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search"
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
                            {status === 'all' ? 'All' : status}
                        </button>
                    ))}
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-slate-200">
                                <th className="text-left py-4 px-6 text-xs font-black text-slate-500 uppercase tracking-wider">Student ID</th>
                                <th className="text-left py-4 px-6 text-xs font-black text-slate-500 uppercase tracking-wider">Name</th>
                                <th className="text-left py-4 px-6 text-xs font-black text-slate-500 uppercase tracking-wider">Check-in Time</th>
                                <th className="text-left py-4 px-6 text-xs font-black text-slate-500 uppercase tracking-wider">Check-out Time</th>
                                <th className="text-left py-4 px-6 text-xs font-black text-slate-500 uppercase tracking-wider">Status</th>
                                <th className="text-left py-4 px-6 text-xs font-black text-slate-500 uppercase tracking-wider">Score</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginatedAttendance.map((student, index) => (
                                <tr key={student.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                                    <td className="py-5 px-6">
                                        <span className="text-sm font-bold text-indigo-600">{student.id}</span>
                                    </td>
                                    <td className="py-5 px-6">
                                        <span className="text-sm font-bold text-slate-900">{student.name}</span>
                                    </td>
                                    <td className="py-5 px-6">
                                        <span className="text-sm text-slate-600">{student.checkIn}</span>
                                    </td>
                                    <td className="py-5 px-6">
                                        <span className="text-sm text-slate-600">{student.checkOut}</span>
                                    </td>
                                    <td className="py-5 px-6">
                                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black ${student.status === 'Present'
                                            ? 'bg-emerald-100 text-emerald-700'
                                            : student.status === 'Late'
                                                ? 'bg-yellow-100 text-yellow-700'
                                                : 'bg-red-100 text-red-700'
                                            }`}>
                                            {student.status === 'Present' && <CheckCircle2 className="w-3 h-3" />}
                                            {student.status === 'Late' && <AlertCircle className="w-3 h-3" />}
                                            {student.status === 'Absent' && <XCircle className="w-3 h-3" />}
                                            {student.status}
                                        </span>
                                    </td>
                                    <td className="py-5 px-6">
                                        <span className="text-sm font-black text-slate-900">{student.score}</span>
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
        </div>
    );
};

export default EventDetail;
