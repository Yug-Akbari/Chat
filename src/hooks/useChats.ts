import { useState, useEffect } from 'react';
import {
    collection,
    query,
    orderBy,
    onSnapshot,
    addDoc,
    serverTimestamp,
    where
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { Chat } from '../types';

export const useChats = (userId: string | undefined) => {
    const [chats, setChats] = useState<Chat[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!userId) return;

        const q = query(
            collection(db, 'chats'),
            where('members', 'array-contains', userId),
            orderBy('lastMessageTime', 'desc')
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const chatsData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })) as Chat[];

            setChats(chatsData);
            setLoading(false);
        });

        return unsubscribe;
    }, [userId]);

    const createChat = async (name: string, members: string[]) => {
        try {
            console.log('Creating chat with members:', members);
            const docRef = await addDoc(collection(db, 'chats'), {
                name,
                members,
                lastMessage: '',
                lastMessageTime: serverTimestamp()
            });
            console.log('Chat created successfully with ID:', docRef.id);
            return docRef.id;
        } catch (error) {
            console.error('Error creating chat:', error);
            throw error;
        }
    };

    return {
        chats,
        loading,
        createChat
    };
};