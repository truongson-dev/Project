import React, { createContext, useContext, useState, useEffect } from 'react';
import { firebaseService, auth } from '../services/firebase';
import { onAuthStateChanged } from 'firebase/auth';

// Khởi tạo context cho Authentication
const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Theo dõi trạng thái đăng nhập của người dùng
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                // Nếu đã đăng nhập vào Firebase, lấy thêm thông tin từ Firestore (nếu có)
                // Ở đây tạm thời lấy thông tin từ localStorage hoặc gọi api nếu cần
                const savedUser = localStorage.getItem('user');
                setUser(savedUser ? JSON.parse(savedUser) : firebaseUser);
            } else {
                setUser(null);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    // Hàm đăng nhập sử dụng Firebase
    const login = async (email, password) => {
        try {
            const userData = await firebaseService.login(email, password);
            setUser(userData);
            // Lưu thông tin user vào localStorage để truy cập nhanh
            localStorage.setItem('user', JSON.stringify(userData));
            return userData;
        } catch (error) {
            console.error("Lỗi đăng nhập:", error);
            throw error;
        }
    };

    // Hàm đăng xuất
    const logout = async () => {
        try {
            await firebaseService.logout();
            setUser(null);
            localStorage.removeItem('user');
        } catch (error) {
            console.error("Lỗi đăng xuất:", error);
        }
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

// Hook tiện ích để sử dụng AuthContext
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
