import React, { useState } from 'react';
import { useAuth } from '../../auth/AuthContext';
import { User, Mail, Phone, Lock, Save, Camera, Bell, Moon } from 'lucide-react';
import { toast } from 'sonner';
import { rtdb, auth } from '../../services/firebase';
import { ref, update } from 'firebase/database';
import { updatePassword, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth';

const Settings = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            // Check if user is at root or in /users/ node
            const userRef = ref(rtdb, user.uid);
            await update(userRef, {
                name: formData.name,
                phone: formData.phone
            });
            toast.success('Cập nhật thông tin thành công!');
        } catch (error) {
            console.error("Error updating profile:", error);
            toast.error('Cập nhật thất bại: ' + error.message);
        } finally {
            setLoading(false);
        }
    };


    const handleChangePassword = async (e) => {
        e.preventDefault();
        if (formData.newPassword !== formData.confirmPassword) {
            toast.error('Mật khẩu mới không khớp!');
            return;
        }

        setLoading(true);
        try {
            const credential = EmailAuthProvider.credential(auth.currentUser.email, formData.currentPassword);
            await reauthenticateWithCredential(auth.currentUser, credential);
            await updatePassword(auth.currentUser, formData.newPassword);

            toast.success('Đổi mật khẩu thành công!');
            setFormData(prev => ({ ...prev, currentPassword: '', newPassword: '', confirmPassword: '' }));
        } catch (error) {
            console.error("Error changing password:", error);
            if (error.code === 'auth/wrong-password') {
                toast.error('Mật khẩu hiện tại không đúng.');
            } else {
                toast.error('Đổi mật khẩu thất bại: ' + error.message);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-8 animate-fade-up">
            <div>
                <h1 className="text-4xl font-black text-slate-900 tracking-tight">Cài đặt hệ thống</h1>
                <p className="text-slate-500 font-medium mt-2">Quản lý thông tin tài khoản và cấu hình hệ thống.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Left Column: Profile Card & Quick Actions */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="card-premium p-8 flex flex-col items-center text-center">
                        <div className="relative group cursor-pointer">
                            <img
                                src={user?.avatar || "https://ui-avatars.com/api/?name=" + user?.name}
                                alt="Profile"
                                className="w-32 h-32 rounded-full object-cover ring-4 ring-slate-50 group-hover:ring-indigo-50 transition-all"
                            />
                            <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <Camera className="w-8 h-8 text-white" />
                            </div>
                        </div>
                        <h2 className="mt-4 text-xl font-black text-slate-900">{user?.name}</h2>
                        <p className="text-slate-500 font-medium text-sm">{user?.role === 'admin' ? 'Quản trị viên' : `Sinh viên - ${user?.studentId}`}</p>

                        <div className="flex gap-2 mt-6 w-full">
                            <button className="flex-1 btn-secondary py-2 text-sm">
                                Upload Avatar
                            </button>
                            <button className="flex-1 btn-outline py-2 text-sm text-rose-500 border-rose-200 hover:bg-rose-50 hover:border-rose-300">
                                Xóa
                            </button>
                        </div>
                    </div>

                    <div className="card-premium p-6 space-y-4">
                        <h3 className="font-bold text-slate-900 uppercase tracking-widest text-xs">Tùy chọn khác</h3>
                        <div className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                                    <Bell className="w-5 h-5" />
                                </div>
                                <span className="font-medium text-slate-700">Thông báo</span>
                            </div>
                            <div className="w-10 h-6 bg-indigo-600 rounded-full relative">
                                <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
                            </div>
                        </div>
                        <div className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-slate-100 text-slate-600 rounded-lg">
                                    <Moon className="w-5 h-5" />
                                </div>
                                <span className="font-medium text-slate-700">Chế độ tối</span>
                            </div>
                            <div className="w-10 h-6 bg-slate-200 rounded-full relative">
                                <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full"></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Edit Forms */}
                <div className="lg:col-span-2 space-y-8">
                    {/* General Info Form */}
                    <div className="card-premium p-8">
                        <div className="flex items-center gap-4 mb-8">
                            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                                <User className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="text-xl font-black text-slate-900">Thông tin chung</h3>
                                <p className="text-slate-500 text-sm">Cập nhật thông tin cá nhân của bạn</p>
                            </div>
                        </div>

                        <form onSubmit={handleUpdateProfile} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Họ và tên</label>
                                    <div className="relative">
                                        <User className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
                                        <input
                                            type="text"
                                            value={formData.name}
                                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                                            className="input-premium pl-12"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Email</label>
                                    <div className="relative">
                                        <Mail className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
                                        <input
                                            type="email"
                                            value={formData.email}
                                            disabled
                                            className="input-premium pl-12 bg-slate-50 text-slate-500 cursor-not-allowed"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Số điện thoại</label>
                                    <div className="relative">
                                        <Phone className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
                                        <input
                                            type="tel"
                                            value={formData.phone}
                                            onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                            className="input-premium pl-12"
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="flex justify-end pt-4">
                                <button type="submit" disabled={loading} className="btn-primary px-8">
                                    {loading ? 'Đang lưu...' : 'Lưu thay đổi'}
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Password Form */}
                    <div className="card-premium p-8">
                        <div className="flex items-center gap-4 mb-8">
                            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                                <Lock className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="text-xl font-black text-slate-900">Bảo mật</h3>
                                <p className="text-slate-500 text-sm">Đổi mật khẩu và bảo mật tài khoản</p>
                            </div>
                        </div>

                        <form onSubmit={handleChangePassword} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Mật khẩu hiện tại</label>
                                <input
                                    type="password"
                                    value={formData.currentPassword}
                                    onChange={e => setFormData({ ...formData, currentPassword: e.target.value })}
                                    className="input-premium"
                                />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Mật khẩu mới</label>
                                    <input
                                        type="password"
                                        value={formData.newPassword}
                                        onChange={e => setFormData({ ...formData, newPassword: e.target.value })}
                                        className="input-premium"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Xác nhận mật khẩu</label>
                                    <input
                                        type="password"
                                        value={formData.confirmPassword}
                                        onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })}
                                        className="input-premium"
                                    />
                                </div>
                            </div>
                            <div className="flex justify-end pt-4">
                                <button type="submit" disabled={loading} className="btn-secondary px-8">
                                    {loading ? 'Đang xử lý...' : 'Đổi mật khẩu'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Settings;
