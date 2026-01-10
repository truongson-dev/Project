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

    if (loading) return null;
    if (!user) return <Navigate to="/login" />;
    if (role && user.role !== role) return <Navigate to={user.role === 'admin' ? '/admin' : '/student'} />;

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
                        <Route path="history" element={<HistoryPage />} />
                        <Route path="leave" element={<LeaveRequest />} />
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
                        <Route path="attendance" element={<AttendanceTable />} />
                        <Route path="analytics" element={<Analytics />} />
                    </Route>

                    <Route path="/" element={<Navigate to="/login" />} />
                </Routes>
            </Router>
        </AuthProvider>
    );
};

export default App;
