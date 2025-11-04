import { useState, useEffect } from 'react';
import { User, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile, deleteUser } from 'firebase/auth';
import { doc, setDoc, getDoc, query, collection, where, getDocs } from 'firebase/firestore';
import { auth, db } from '../firebase/config';

export interface UserProfile {
    uid: string;
    email: string;
    username: string;
    hashId: string;
    fullId: string; // username#hashId
    createdAt: Date;
}

const generateHashId = (): string => {
    return Math.floor(1000 + Math.random() * 9000).toString();
};

export const useAuth = () => {
    const [user, setUser] = useState<User | null>(null);
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            setUser(user);
            if (user) {
                // Fetch user profile from Firestore
                const userDoc = await getDoc(doc(db, 'users', user.uid));
                if (userDoc.exists()) {
                    setUserProfile(userDoc.data() as UserProfile);
                }
            } else {
                setUserProfile(null);
            }
            setLoading(false);
        });

        return unsubscribe;
    }, []);

    const signUp = async (email: string, password: string, username: string, customHashId: string) => {
        try {
            // Create the user account
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            // Use the custom hash ID provided by user
            const hashId = customHashId;
            const fullId = `${username}#${hashId}`;

            // Update Firebase Auth profile
            await updateProfile(user, {
                displayName: fullId
            });

            // Create user profile in Firestore
            const profile: UserProfile = {
                uid: user.uid,
                email: user.email!,
                username,
                hashId,
                fullId,
                createdAt: new Date()
            };

            await setDoc(doc(db, 'users', user.uid), profile);
            setUserProfile(profile);
        } catch (error) {
            console.error('Error signing up:', error);
            throw error;
        }
    };

    const signIn = async (email: string, password: string) => {
        try {
            await signInWithEmailAndPassword(auth, email, password);
        } catch (error) {
            console.error('Error signing in:', error);
            throw error;
        }
    };

    const logout = async () => {
        try {
            await signOut(auth);
            setUserProfile(null);
        } catch (error) {
            console.error('Error signing out:', error);
        }
    };

    return {
        user,
        userProfile,
        loading,
        signUp,
        signIn,
        logout
    };
};