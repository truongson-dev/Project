import React, { useEffect, useState, useRef } from 'react';
import { Html5QrcodeScanner, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import {
    QrCode,
    CheckCircle2,
    AlertCircle,
    ArrowLeft,
    LogIn,
    LogOut,
    User,
    Calendar,
    Clock,
    Search
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../utils/api';
import { toast } from 'sonner';

const StudentScanner = () => {
    const [scanResult, setScanResult] = useState(null);      // Lưu kết quả sau khi giải mã QR (MSSV:EVENT_ID)
    const [status, setStatus] = useState('idle');           // Trạng thái: idle (đang chờ), scanned (đã quét xong), success (thành công)
    const [scanMode, setScanMode] = useState('check-in');   // Chế độ: 'check-in' (vào) hoặc 'check-out' (về)
    const [scannedStudent, setScannedStudent] = useState(null); // Thông tin sinh viên vừa quét được
    const scannerRef = useRef(null);                        // Tham chiếu đến bộ quét QR
    const navigate = useNavigate();

    useEffect(() => {
        initScanner();
        return () => {
            if (scannerRef.current) {
                scannerRef.current.clear().catch(err => console.error(err));
            }
        };
    }, [scanMode, status]);

    const initScanner = () => {
        if (status !== 'idle') return;

        const scanner = new Html5QrcodeScanner(
            'reader',
            {
                fps: 10,
                qrbox: { width: 250, height: 250 },
                formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE]
            },
            false
        );

        scanner.render(onScanSuccess, onScanFailure);
        scannerRef.current = scanner;
    };

    // --- NHẬN KẾT QUẢ KHI QUÉT THÀNH CÔNG ---
    async function onScanSuccess(decodedText) {
        if (status !== 'idle') return;

        // Định dạng QR mong đợi: "MSSV:MÃ_SỰ_KIỆN"
        const [studentId, eventId] = decodedText.split(':');

        if (!studentId || !eventId) {
            toast.error('Mã QR không hợp lệ!');
            return;
        }

        setScanResult(decodedText);
        setStatus('scanned');

        // Tắt camera ngay sau khi quét được mã hợp lệ để xử lý tiếp
        if (scannerRef.current) {
            await scannerRef.current.clear();
        }

        // Truy vấn thông tin sinh viên từ Database theo MSSV
        const student = await api.findUserByStudentId(studentId);
        if (student) {
            setScannedStudent(student);
        } else {
            toast.error('Không tìm thấy thông tin sinh viên!');
            handleReset(); // Quay lại trạng thái ban đầu nếu không tìm thấy
            initScanner();
        }
    }

    function onScanFailure(error) { }

    const confirmAttendance = async () => {
        try {
            const [_, eventId] = scanResult.split(':');
            const userId = scannedStudent.uid;

            if (scanMode === 'check-in') {
                await api.checkIn(userId, eventId, 'Present', 10); // Default 10 points for check-in
                toast.success(`Đã check-in cho ${scannedStudent.name}`);
            } else {
                await api.checkOut(userId, eventId);
                toast.success(`Đã check-out cho ${scannedStudent.name}`);
            }
            setStatus('idle');
            setScanResult(null);
            setScannedStudent(null);
        } catch (err) {
            toast.error('Lỗi: ' + err.message);
        }
    };

    const handleReset = () => {
        setStatus('idle');
        setScanResult(null);
        setScannedStudent(null);
    };

    return (
        <div className="max-w-5xl mx-auto space-y-10 animate-fade-up">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight">Quét thẻ Sinh viên 📸</h1>
                    <p className="text-slate-500 font-medium mt-2">Dùng camera để điểm danh khi sinh viên xuất trình mã QR cá nhân.</p>
                </div>
                <div className="flex bg-white p-1 rounded-2xl border border-slate-200 shadow-sm h-14">
                    <button
                        onClick={() => { setScanMode('check-in'); handleReset(); }}
                        className={`flex items-center gap-2 px-6 rounded-xl text-sm font-bold transition-all ${scanMode === 'check-in'
                            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                            : 'text-slate-500 hover:bg-slate-50'
                            }`}
                    >
                        <LogIn className="w-4 h-4" />
                        <span>Điểm danh Đến</span>
                    </button>
                    <button
                        onClick={() => { setScanMode('check-out'); handleReset(); }}
                        className={`flex items-center gap-2 px-6 rounded-xl text-sm font-bold transition-all ${scanMode === 'check-out'
                            ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/20'
                            : 'text-slate-500 hover:bg-slate-50'
                            }`}
                    >
                        <LogOut className="w-4 h-4" />
                        <span>Điểm danh Về</span>
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                {/* Scanner Side */}
                <div className="space-y-6">
                    <div className="card-premium p-4 aspect-square flex items-center justify-center bg-slate-900 relative overflow-hidden">
                        {status === 'idle' ? (
                            <div id="reader" className="w-full !border-none"></div>
                        ) : (
                            <div className="flex flex-col items-center justify-center text-white text-center p-10">
                                <div className="w-32 h-32 bg-indigo-500/20 rounded-full flex items-center justify-center mb-8 border-4 border-indigo-500/30 animate-pulse">
                                    <User className="w-16 h-16 text-indigo-400" />
                                </div>
                                <h3 className="text-3xl font-black mb-2">Đã quét thấy!</h3>
                                <p className="text-slate-400 font-medium mb-10">Vui lòng kiểm tra thông tin bên phải để xác nhận.</p>
                                <div className="flex gap-4">
                                    <button onClick={handleReset} className="px-8 py-3 bg-white/10 text-white font-bold rounded-2xl hover:bg-white/20 transition-all border border-white/10">Quét lại</button>
                                    <button onClick={confirmAttendance} className={`px-8 py-3 font-bold rounded-2xl shadow-xl transition-all ${scanMode === 'check-in' ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'bg-rose-600 text-white hover:bg-rose-700'
                                        }`}>Xác nhận ngay</button>
                                </div>
                            </div>
                        )}

                        <div className="absolute top-4 right-4 flex gap-2 z-20">
                            <div className="px-3 py-1.5 bg-slate-800/80 backdrop-blur-md rounded-xl flex items-center gap-2 border border-slate-700/50">
                                <div className={`w-2 h-2 rounded-full animate-pulse ${scanMode === 'check-in' ? 'bg-indigo-500' : 'bg-rose-500'}`}></div>
                                <span className="text-[10px] font-black text-white uppercase tracking-widest">{scanMode}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Student Info Side */}
                <div className="space-y-8">
                    {scannedStudent ? (
                        <div className="card-premium p-8 animate-in slide-in-from-right duration-500">
                            <div className="flex items-center gap-6 mb-8">
                                <img src={scannedStudent.avatar} alt="" className="w-20 h-20 rounded-3xl bg-slate-100 ring-4 ring-indigo-50" />
                                <div>
                                    <h3 className="text-3xl font-black text-slate-900 tracking-tight">{scannedStudent.name}</h3>
                                    <p className="text-indigo-600 font-bold uppercase tracking-widest text-xs mt-1">{scannedStudent.studentId} • {scannedStudent.class}</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4">
                                <div className="p-5 rounded-3xl bg-slate-50 border border-slate-100">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Sự kiện đã đăng ký</p>
                                    <div className="flex items-center gap-3">
                                        <Calendar className="w-5 h-5 text-indigo-500" />
                                        <span className="font-bold text-slate-800">Workshop AI trong Giáo dục</span>
                                    </div>
                                </div>
                                <div className="p-5 rounded-3xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                                    <div>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Trạng thái hiện tại</p>
                                        <div className="flex items-center gap-2">
                                            <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                                            <span className="font-bold text-slate-800">Hợp lệ để điểm danh</span>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Điểm CC</p>
                                        <span className="text-xl font-black text-indigo-600">{scannedStudent.attendanceScore}%</span>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8 pt-8 border-t border-slate-100 flex items-center justify-center gap-4">
                                <button onClick={handleReset} className="btn-secondary flex-1 py-4">Hủy bỏ</button>
                                <button onClick={confirmAttendance} className={`btn-primary flex-1 py-4 ${scanMode === 'check-in' ? 'bg-indigo-600' : 'bg-rose-600 hover:bg-rose-700'}`}>
                                    {scanMode === 'check-in' ? 'Xác nhận Đến' : 'Xác nhận Về'}
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="card-premium p-12 flex flex-col items-center justify-center text-center">
                            <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-8 border border-slate-100 shadow-inner">
                                <QrCode className="w-10 h-10 text-slate-300" />
                            </div>
                            <h3 className="text-2xl font-black text-slate-900 tracking-tight">Chưa có dữ liệu</h3>
                            <p className="text-slate-500 font-medium mt-3 max-w-sm">Quét mã QR trên ứng dụng của sinh viên để hiển thị thông tin chi tiết tại đây.</p>
                            <div className="mt-10 w-full pt-10 border-t border-slate-50 space-y-4">
                                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest text-slate-400">
                                    <span>Lượt quét gần nhất</span>
                                    <Search className="w-4 h-4" />
                                </div>
                                <div className="space-y-2">
                                    {[1, 2].map(i => (
                                        <div key={i} className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50/50 border border-slate-100 opacity-50">
                                            <div className="w-8 h-8 rounded-lg bg-white"></div>
                                            <div className="flex-1 text-left">
                                                <div className="h-2 w-24 bg-slate-200 rounded"></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default StudentScanner;
