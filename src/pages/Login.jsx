// pages/Login.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { QrCode, Mail, Lock, Loader2, ArrowRight } from 'lucide-react';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        
        // Validate input
        if (!email || !password) {
            setError('Vui lòng nhập đầy đủ email và mật khẩu');
            setLoading(false);
            return;
        }

        try {
            // Gọi login từ AuthContext (Firebase)
            const user = await login(email, password);
            
            // Điều hướng theo role
            if (user.role === 'admin') {
                navigate('/admin', { replace: true });
            } else {
                navigate('/student', { replace: true });
            }
        } catch (err) {
            // Xử lý lỗi từ Firebase
            console.error('Login error:', err);
            setError(err.message || 'Đăng nhập thất bại. Vui lòng thử lại.');
        } finally {
            setLoading(false);
        }
    };

    // Demo credentials cho testing
    const fillDemoCredentials = (role) => {
        if (role === 'student') {
            setEmail('student@dnc.edu.vn');
            setPassword('student123');
        } else if (role === 'admin') {
            setEmail('admin@dnc.edu.vn');
            setPassword('admin123');
        }
    };

    return (
        <div className="min-h-screen grid lg:grid-cols-2">
            {/* Left Side - Visual */}
            <div className="hidden lg:flex flex-col justify-center p-12 mesh-background text-white relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full bg-slate-900/20 backdrop-blur-[2px]"></div>

                <div className="relative z-10 max-w-lg">
                    <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mb-8 border border-white/30">
                        <QrCode className="w-9 h-9 text-white" />
                    </div>
                    <h1 className="text-6xl font-black mb-6 leading-tight tracking-tighter">
                        Quản lý chuyên cần <br />
                        <span className="text-white/80">Thông minh & Minh bạch</span>
                    </h1>
                    <p className="text-xl text-white/70 font-medium mb-12">
                        Hệ thống hỗ trợ sinh viên và giảng viên Trường Cao Đẳng Đà Nẵng trong việc theo dõi, điểm danh và thống kê học tập.
                    </p>

                    <div className="flex gap-6">
                        <div className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/20 flex-1">
                            <p className="text-3xl font-black mb-1">98%</p>
                            <p className="text-white/60 text-sm font-bold uppercase tracking-wider">Tỉ lệ tham gia</p>
                        </div>
                        <div className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/20 flex-1">
                            <p className="text-3xl font-black mb-1">2k+</p>
                            <p className="text-white/60 text-sm font-bold uppercase tracking-wider">Sinh viên</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Side - Form */}
            <div className="flex flex-col justify-center items-center p-8 bg-white">
                <div className="w-full max-w-md">
                    <div className="lg:hidden flex items-center gap-3 mb-10 justify-center">
                        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                            <QrCode className="w-6 h-6" />
                        </div>
                        <h2 className="font-extrabold text-2xl text-slate-900 tracking-tight">DNC ATTEND</h2>
                    </div>

                    <div className="mb-10 text-center lg:text-left">
                        <h3 className="text-4xl font-black text-slate-900 mb-3 tracking-tight">Chào mừng trở lại!</h3>
                        <p className="text-slate-500 font-medium">Vui lòng đăng nhập để tiếp tục quản lý chuyên cần.</p>
                    </div>

                    {error && (
                        <div className="bg-rose-50 border border-rose-100 text-rose-600 p-4 rounded-2xl mb-6 text-sm font-bold flex items-center gap-3 animate-in fade-in duration-300">
                            <div className="w-2 h-2 rounded-full bg-rose-600"></div>
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700 ml-1">Email của bạn</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none group-focus-within:text-indigo-600 transition-colors">
                                    <Mail className="w-5 h-5 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                                </div>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="name@dnc.edu.vn"
                                    className="input-premium pl-14"
                                    required
                                    disabled={loading}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center justify-between ml-1">
                                <label className="text-sm font-bold text-slate-700">Mật khẩu</label>
                                <button 
                                    type="button"
                                    onClick={() => navigate('/forgot-password')}
                                    className="text-sm font-bold text-indigo-600 hover:underline disabled:opacity-50"
                                    disabled={loading}
                                >
                                    Quên mật khẩu?
                                </button>
                            </div>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none group-focus-within:text-indigo-600 transition-colors">
                                    <Lock className="w-5 h-5 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                                </div>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="input-premium pl-14"
                                    required
                                    disabled={loading}
                                    minLength={6}
                                />
                            </div>
                        </div>

                        <button
                            disabled={loading}
                            type="submit"
                            className="btn-primary w-full h-14 group disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <div className="flex items-center justify-center gap-3">
                                    <Loader2 className="w-6 h-6 animate-spin" />
                                    <span>Đang xử lý...</span>
                                </div>
                            ) : (
                                <div className="flex items-center justify-center gap-3">
                                    <span>Đăng nhập hệ thống</span>
                                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                </div>
                            )}
                        </button>
                    </form>

                    {/* Demo buttons cho testing */}
                    <div className="mt-8 flex gap-3">
                        <button
                            type="button"
                            onClick={() => fillDemoCredentials('student')}
                            className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-colors text-sm"
                            disabled={loading}
                        >
                            Demo Sinh viên
                        </button>
                        <button
                            type="button"
                            onClick={() => fillDemoCredentials('admin')}
                            className="flex-1 py-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded-xl transition-colors text-sm"
                            disabled={loading}
                        >
                            Demo Admin
                        </button>
                    </div>

                    <div className="mt-10 pt-10 border-t border-slate-100 text-center">
                        <p className="text-sm text-slate-400 mb-2">
                            <span className="font-bold text-slate-500">Để test:</span> Sử dụng email và mật khẩu demo
                        </p>
                        <div className="text-xs text-slate-500 space-y-1">
                            <p>Sinh viên: <span className="font-mono">student@dnc.edu.vn</span> / <span className="font-mono">student123</span></p>
                            <p>Admin: <span className="font-mono">admin@dnc.edu.vn</span> / <span className="font-mono">admin123</span></p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;