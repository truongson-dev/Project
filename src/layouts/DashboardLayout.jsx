import React, { useState } from 'react';
import { useNavigate, useLocation, Link, Outlet } from 'react-router-dom';
import {
    LayoutDashboard,
    Calendar,
    QrCode,
    History,
    FileText,
    Settings,
    LogOut,
    Bell,
    Search,
    Users,
    BarChart3,
    PlusCircle,
    Menu,
    X,
    Camera
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext';

const DashboardLayout = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const studentMenu = [
        { title: 'Dashboard', icon: LayoutDashboard, path: '/student' },
        { title: 'Sự kiện', icon: Calendar, path: '/student/events' },
        { title: 'Lịch sử', icon: History, path: '/student/history' },
        { title: 'Xin phép', icon: FileText, path: '/student/leave' },
    ];

    const adminMenu = [
        { title: 'Tổng quan', icon: LayoutDashboard, path: '/admin' },
        { title: 'Quét sinh viên', icon: Camera, path: '/admin/scan' },
        { title: 'Quản lý sự kiện', icon: Calendar, path: '/admin/events' },
        { title: 'Điểm danh', icon: Users, path: '/admin/attendance' },
        { title: 'Duyệt đơn', icon: FileText, path: '/admin/leave-requests' },
        { title: 'Thống kê', icon: BarChart3, path: '/admin/analytics' },
    ];

    const menuItems = user?.role === 'admin' ? adminMenu : studentMenu;

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-slate-50 flex">
            {/* Sidebar - Desktop */}
            <aside className="hidden lg:flex flex-col w-72 bg-white border-r border-slate-200 p-6 sticky top-0 h-screen">
                <div className="flex items-center gap-3 mb-10 px-2">
                    <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-600/30">
                        <QrCode className="w-7 h-7" />
                    </div>
                    <div>
                        <h2 className="font-black text-slate-900 leading-none text-xl tracking-tight">DNC ATTEND</h2>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1 block">Campus System</span>
                    </div>
                </div>

                <nav className="flex-1 space-y-2">
                    {menuItems.map((item) => {
                        const isActive = location.pathname === item.path;
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`sidebar-link ${isActive ? 'sidebar-link-active' : ''}`}
                            >
                                <item.icon className="w-5 h-5" />
                                <span>{item.title}</span>
                            </Link>
                        );
                    })}
                </nav>

                <div className="mt-auto space-y-2">
                    <Link
                        to={user?.role === 'admin' ? '/admin/settings' : '/student/settings'}
                        className={`sidebar-link w-full text-left ${location.pathname.includes('settings') ? 'sidebar-link-active' : ''}`}
                    >
                        <Settings className="w-5 h-5" />
                        <span>Cài đặt</span>
                    </Link>
                    <button
                        onClick={handleLogout}
                        className="sidebar-link w-full text-left text-rose-500 hover:text-rose-600 hover:bg-rose-50"
                    >
                        <LogOut className="w-5 h-5" />
                        <span>Đăng xuất</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col min-w-0">
                {/* Header */}
                <header className="h-20 bg-white border-b border-slate-200 px-6 lg:px-10 flex items-center justify-between sticky top-0 z-30">
                    <div className="lg:hidden">
                        <button
                            onClick={() => setIsMobileMenuOpen(true)}
                            className="p-2 -ml-2 text-slate-600"
                        >
                            <Menu className="w-6 h-6" />
                        </button>
                    </div>

                    <div className="hidden md:flex items-center flex-1 max-w-md bg-slate-100 rounded-2xl px-4 py-2 ml-4">
                        <Search className="w-5 h-5 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Tìm kiếm sự kiện, tài liệu..."
                            className="bg-transparent border-none focus:ring-0 text-sm ml-2 w-full text-slate-600"
                        />
                    </div>

                    <div className="flex items-center gap-4">
                        <button className="relative p-2.5 bg-slate-50 text-slate-600 rounded-xl hover:bg-slate-100 transition-colors">
                            <Bell className="w-5 h-5" />
                            <span className="absolute top-2 right-2 w-2 h-2 bg-indigo-500 rounded-full ring-2 ring-white"></span>
                        </button>
                        <div className="hidden sm:flex items-center gap-3 pl-4 border-l border-slate-200">
                            <div className="text-right">
                                <p className="text-sm font-bold text-slate-900 leading-tight">{user?.name}</p>
                                <p className="text-[11px] text-slate-500 font-medium">{user?.role === 'admin' ? 'Giảng viên' : user?.studentId}</p>
                            </div>
                            <img
                                src={user?.avatar}
                                alt="Avatar"
                                className="w-10 h-10 rounded-xl object-cover ring-2 ring-indigo-50"
                            />
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <div className="p-6 lg:p-10 page-transition">
                    <Outlet />
                </div>
            </main>

            {/* Mobile Menu Overlay */}
            {isMobileMenuOpen && (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)}></div>
                    <aside className="fixed inset-y-0 left-0 w-72 bg-white p-6 shadow-2xl animate-in slide-in-from-left duration-300">
                        <div className="flex justify-between items-center mb-10">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
                                    <QrCode className="w-6 h-6" />
                                </div>
                                <h2 className="font-black text-slate-900">DNC ATTEND</h2>
                            </div>
                            <button onClick={() => setIsMobileMenuOpen(false)}>
                                <X className="w-6 h-6 text-slate-400" />
                            </button>
                        </div>
                        <nav className="space-y-2">
                            {menuItems.map((item) => (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className={`sidebar-link ${location.pathname === item.path ? 'sidebar-link-active' : ''}`}
                                >
                                    <item.icon className="w-5 h-5" />
                                    <span>{item.title}</span>
                                </Link>
                            ))}
                        </nav>
                    </aside>
                </div>
            )}
        </div>
    );
};

export default DashboardLayout;
