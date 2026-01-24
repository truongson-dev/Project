import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth/AuthContext';
import { Toaster } from 'sonner';
import DashboardLayout from './layouts/DashboardLayout';
import Login from './pages/Login';

// Student Pages
import StudentDashboard from './pages/student/Dashboard';
import EventList from './pages/student/EventList';
import EventDetail from './pages/student/EventDetail';
import HistoryPage from './pages/student/HistoryPage';
import LeaveRequest from './pages/student/LeaveRequest';
import StudentSettings from './pages/student/Settings';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import EventManager from './pages/admin/EventManager';
import AdminEventDetail from './pages/admin/EventDetail';
import AttendanceTable from './pages/admin/AttendanceTable';
import Analytics from './pages/admin/Analytics';
import StudentScanner from './pages/admin/StudentScanner';
import AdminSettings from './pages/admin/Settings';
import AdminLeaveManagement from './pages/admin/LeaveManagement';

const ProtectedRoute = ({ children, role }) => {
    const { user, loading } = useAuth();

    if (loading) return null;

    // Nếu chưa đăng nhập -> về trang login
    if (!user) return <Navigate to="/login" />;

    // Nếu đã đăng nhập nhưng chưa có dữ liệu role (mới tạo tài khoản)
    // Tạm thời cho phép vào trang student để tránh lỗi màn hình trắng
    if (!user.role) {
        console.warn("User has no role defined in Firestore. Defaulting to student view.");
        return role === 'student' ? children : <Navigate to="/student" />;
    }

    // Kiểm tra quyền truy cập
    if (role && user.role !== role) {
        return <Navigate to={user.role === 'admin' ? '/admin' : '/student'} />;
    }

    return children;
};


const App = () => {
    return (
        <AuthProvider>
            <Toaster position="top-right" richColors />
            <Router>
                <Routes>
                    <Route path="/login" element={<Login />} />

                    {/* Student Routes */}
                    <Route path="/student" element={
                        <ProtectedRoute role="student">
                            <DashboardLayout />
                        </ProtectedRoute>
                    }>
                        <Route index element={<StudentDashboard />} />
                        <Route path="events" element={<EventList />} />
                        <Route path="events/:eventId" element={<EventDetail />} />
                        <Route path="history" element={<HistoryPage />} />
                        <Route path="leave" element={<LeaveRequest />} />
                        <Route path="settings" element={<StudentSettings />} />
                    </Route>

                    {/* Admin Routes */}
                    <Route path="/admin" element={
                        <ProtectedRoute role="admin">
                            <DashboardLayout />
                        </ProtectedRoute>
                    }>
                        <Route index element={<AdminDashboard />} />
                        <Route path="scan" element={<StudentScanner />} />
                        <Route path="events" element={<EventManager />} />
                        <Route path="events/:eventId" element={<AdminEventDetail />} />
                        <Route path="attendance" element={<AttendanceTable />} />
                        <Route path="analytics" element={<Analytics />} />
                        <Route path="leave-requests" element={<AdminLeaveManagement />} />
                        <Route path="settings" element={<AdminSettings />} />
                    </Route>

                    <Route path="/" element={<Navigate to="/login" />} />
                </Routes>
            </Router>
        </AuthProvider>
    );
};

export default App;
