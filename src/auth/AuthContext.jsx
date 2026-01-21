import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, rtdb } from '../services/firebase';
import {
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from 'firebase/auth';
import { ref, get } from 'firebase/database';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            if (currentUser) {
                try {
                    let userData = null;
                    const rootRef = ref(rtdb, currentUser.uid);
                    const rootSnap = await get(rootRef);

                    if (rootSnap.exists()) {
                        userData = rootSnap.val();
                    } else {
                        const usersRef = ref(rtdb, `users/${currentUser.uid}`);
                        const usersSnap = await get(usersRef);
                        if (usersSnap.exists()) {
                            userData = usersSnap.val();
                        }
                    }

                    if (userData) {
                        setUser({
                            uid: currentUser.uid,
                            email: currentUser.email,
                            ...userData
                        });
                    } else {
                        setUser(currentUser);
                    }
                } catch (error) {
                    console.error("Error fetching user data:", error);
                    setUser(currentUser);
                }
            } else {
                setUser(null);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);


    const login = async (email, password) => {
        try {
            const result = await signInWithEmailAndPassword(auth, email, password);
            const currentUser = result.user;

            // Fetch RTDB document immediately
            let userData = null;
            const rootRef = ref(rtdb, currentUser.uid);
            const rootSnap = await get(rootRef);

            if (rootSnap.exists()) {
                userData = rootSnap.val();
            } else {
                const usersRef = ref(rtdb, `users/${currentUser.uid}`);
                const usersSnap = await get(usersRef);
                if (usersSnap.exists()) {
                    userData = usersSnap.val();
                }
            }

            if (userData) {
                const mergedUser = {
                    uid: currentUser.uid,
                    email: currentUser.email,
                    ...userData
                };
                setUser(mergedUser);
                return mergedUser;
            }
            return currentUser;
        } catch (error) {
            throw error;
        }
    };



    const logout = async () => {
        try {
            await signOut(auth);
        } catch (error) {
            console.error("Logout error:", error);
        }
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {!loading && children}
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
