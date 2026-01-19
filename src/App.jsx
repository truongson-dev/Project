// App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth/AuthContext';
import { Toaster } from 'sonner';
import DashboardLayout from './layouts/DashboardLayout';
import Login from './pages/Login';

// Student Pages
import StudentDashboard from './pages/student/Dashboard';
import EventList from './pages/student/EventList';
import HistoryPage from './pages/student/HistoryPage';
import LeaveRequest from './pages/student/LeaveRequest';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import EventManager from './pages/admin/EventManager';
import AttendanceTable from './pages/admin/AttendanceTable';
import Analytics from './pages/admin/Analytics';
import StudentScanner from './pages/admin/StudentScanner';

const ProtectedRoute = ({ children, role }) => {
    const { user, loading } = useAuth();

    // Hiển thị loading screen
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    // Chưa đăng nhập thì chuyển đến login
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // Kiểm tra role nếu được chỉ định
    if (role && user.role !== role) {
        // Chuyển hướng đến trang mặc định theo role
        return <Navigate to={user.role === 'admin' ? '/admin' : '/student'} replace />;
    }

    return children;
};

// Route cho các role cụ thể
const StudentRoute = ({ children }) => (
    <ProtectedRoute role="student">{children}</ProtectedRoute>
);

const AdminRoute = ({ children }) => (
    <ProtectedRoute role="admin">{children}</ProtectedRoute>
);

// Loading component cho khi chờ xác thực
const AuthLoading = () => (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-white">
        <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-6 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center animate-pulse">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            </div>
            <h3 className="text-lg font-bold text-slate-700">Đang xác thực...</h3>
            <p className="text-slate-500 text-sm mt-2">Vui lòng đợi trong giây lát</p>
        </div>
    </div>
);

const App = () => {
    return (
        <Router>
            <AuthProvider>
                <Toaster 
                    position="top-right" 
                    richColors 
                    toastOptions={{
                        className: 'font-medium',
                        duration: 3000,
                    }}
                />
                <Routes>
                    {/* Public Routes */}
                    <Route path="/login" element={<Login />} />

                    {/* Student Routes */}
                    <Route path="/student" element={
                        <StudentRoute>
                            <DashboardLayout />
                        </StudentRoute>
                    }>
                        <Route index element={<StudentDashboard />} />
                        <Route path="events" element={<EventList />} />
                        <Route path="history" element={<HistoryPage />} />
                        <Route path="leave" element={<LeaveRequest />} />
                    </Route>

                    {/* Admin Routes */}
                    <Route path="/admin" element={
                        <AdminRoute>
                            <DashboardLayout />
                        </AdminRoute>
                    }>
                        <Route index element={<AdminDashboard />} />
                        <Route path="scan" element={<StudentScanner />} />
                        <Route path="events" element={<EventManager />} />
                        <Route path="attendance" element={<AttendanceTable />} />
                        <Route path="analytics" element={<Analytics />} />
                    </Route>

                    {/* Default Route */}
                    <Route path="/" element={<Navigate to="/login" replace />} />
                    
                    {/* Fallback Route */}
                    <Route path="*" element={<Navigate to="/login" replace />} />
                </Routes>
            </AuthProvider>
        </Router>
    );
};

export default App;