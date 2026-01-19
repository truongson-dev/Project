// auth/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  updateProfile 
} from 'firebase/auth';
import { ref, get, set } from 'firebase/database';
import { auth, database } from '../services/firebaseConfig';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                try {
                    // Lấy thông tin user từ database
                    const userRef = ref(database, `users/${firebaseUser.uid}`);
                    const snapshot = await get(userRef);
                    
                    let userData = {
                        uid: firebaseUser.uid,
                        email: firebaseUser.email,
                        displayName: firebaseUser.displayName || '',
                        photoURL: firebaseUser.photoURL || '',
                        role: 'student' // Mặc định là student
                    };
                    
                    if (snapshot.exists()) {
                        const dbData = snapshot.val();
                        userData = {
                            ...userData,
                            ...dbData
                        };
                    } else {
                        // Nếu user mới đăng nhập lần đầu, tạo record mới
                        await set(userRef, {
                            email: firebaseUser.email,
                            displayName: firebaseUser.displayName || '',
                            role: 'student',
                            createdAt: new Date().toISOString()
                        });
                    }
                    
                    setUser(userData);
                    localStorage.setItem('user', JSON.stringify(userData));
                } catch (error) {
                    console.error("Error fetching user data:", error);
                    // Fallback: chỉ lấy thông tin cơ bản từ Firebase Auth
                    setUser({
                        uid: firebaseUser.uid,
                        email: firebaseUser.email,
                        displayName: firebaseUser.displayName || '',
                        role: 'student'
                    });
                }
            } else {
                setUser(null);
                localStorage.removeItem('user');
            }
            setLoading(false);
        });

        // Kiểm tra user trong localStorage khi khởi động
        const savedUser = localStorage.getItem('user');
        if (savedUser && !user) {
            setUser(JSON.parse(savedUser));
        }

        return () => unsubscribe();
    }, []);

    const login = async (email, password) => {
        try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            const firebaseUser = userCredential.user;
            
            // Lấy thông tin user từ database
            const userRef = ref(database, `users/${firebaseUser.uid}`);
            const snapshot = await get(userRef);
            
            let userData = {
                uid: firebaseUser.uid,
                email: firebaseUser.email,
                displayName: firebaseUser.displayName || '',
                photoURL: firebaseUser.photoURL || '',
                role: 'student'
            };
            
            if (snapshot.exists()) {
                userData = { ...userData, ...snapshot.val() };
            }
            
            setUser(userData);
            localStorage.setItem('user', JSON.stringify(userData));
            return userData;
        } catch (error) {
            console.error("Login error:", error);
            throw new Error(getFirebaseErrorMessage(error.code));
        }
    };

    const signup = async (email, password, userData = {}) => {
        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const firebaseUser = userCredential.user;
            
            // Cập nhật profile nếu có displayName
            if (userData.displayName) {
                await updateProfile(firebaseUser, {
                    displayName: userData.displayName
                });
            }
            
            // Lưu thông tin bổ sung vào database
            const userRef = ref(database, `users/${firebaseUser.uid}`);
            await set(userRef, {
                email: email,
                displayName: userData.displayName || '',
                role: userData.role || 'student',
                ...userData,
                createdAt: new Date().toISOString()
            });
            
            const newUser = {
                uid: firebaseUser.uid,
                email: firebaseUser.email,
                displayName: userData.displayName || '',
                role: userData.role || 'student',
                ...userData
            };
            
            setUser(newUser);
            localStorage.setItem('user', JSON.stringify(newUser));
            return newUser;
        } catch (error) {
            console.error("Signup error:", error);
            throw new Error(getFirebaseErrorMessage(error.code));
        }
    };

    const logout = async () => {
        try {
            await signOut(auth);
            setUser(null);
            localStorage.removeItem('user');
        } catch (error) {
            console.error("Logout error:", error);
            throw new Error(getFirebaseErrorMessage(error.code));
        }
    };

    const updateUserProfile = async (updates) => {
        try {
            if (!user) throw new Error('No user logged in');
            
            // Cập nhật trong Firebase Auth
            if (updates.displayName || updates.photoURL) {
                await updateProfile(auth.currentUser, {
                    displayName: updates.displayName || user.displayName,
                    photoURL: updates.photoURL || user.photoURL
                });
            }
            
            // Cập nhật trong database
            const userRef = ref(database, `users/${user.uid}`);
            await set(userRef, {
                ...user,
                ...updates,
                updatedAt: new Date().toISOString()
            });
            
            // Cập nhật state
            const updatedUser = { ...user, ...updates };
            setUser(updatedUser);
            localStorage.setItem('user', JSON.stringify(updatedUser));
            
            return updatedUser;
        } catch (error) {
            console.error("Update profile error:", error);
            throw error;
        }
    };

    const getFirebaseErrorMessage = (errorCode) => {
        switch (errorCode) {
            case 'auth/invalid-email':
                return 'Email không hợp lệ';
            case 'auth/user-disabled':
                return 'Tài khoản đã bị vô hiệu hóa';
            case 'auth/user-not-found':
                return 'Không tìm thấy tài khoản với email này';
            case 'auth/wrong-password':
                return 'Mật khẩu không chính xác';
            case 'auth/email-already-in-use':
                return 'Email đã được sử dụng';
            case 'auth/weak-password':
                return 'Mật khẩu quá yếu (ít nhất 6 ký tự)';
            case 'auth/network-request-failed':
                return 'Lỗi kết nối mạng. Vui lòng thử lại';
            case 'auth/too-many-requests':
                return 'Quá nhiều yêu cầu. Vui lòng thử lại sau';
            case 'auth/operation-not-allowed':
                return 'Phương thức đăng nhập không được hỗ trợ';
            case 'auth/invalid-credential':
                return 'Thông tin đăng nhập không hợp lệ';
            default:
                return 'Đăng nhập thất bại. Vui lòng thử lại';
        }
    };

    const value = {
        user,
        login,
        signup,
        logout,
        updateUserProfile,
        loading
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};