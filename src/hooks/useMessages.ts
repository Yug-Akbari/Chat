import { useState, useEffect } from 'react';
import {
    collection,
    query,
    orderBy,
    onSnapshot,
    addDoc,
    serverTimestamp,
    doc,
    updateDoc
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { Message } from '../types';

export const useMessages = (chatId: string | null) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!chatId) {
            setMessages([]);
            setLoading(false);
            return;
        }

        const q = query(
            collection(db, 'chats', chatId, 'messages'),
            orderBy('timestamp', 'asc')
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            console.log('Messages snapshot received for chatId:', chatId);
            console.log('Number of message docs:', snapshot.docs.length);

            const messagesData = snapshot.docs.map(doc => {
                const data = doc.data();
                console.log('Message data:', data);
                return {
                    id: doc.id,
                    ...data
                };
            }) as Message[];

            console.log('Processed messages:', messagesData);
            setMessages(messagesData);
            setLoading(false);
        }, (error) => {
            console.error('Error listening to messages:', error);
            setLoading(false);
        });

        return unsubscribe;
    }, [chatId]);

    const sendMessage = async (
        text: string,
        userId: string,
        userName: string,
        chatId: string
    ) => {
        if (!text.trim() || !chatId) {
            console.log('Message not sent - missing text or chatId:', { text: text.trim(), chatId });
            return;
        }

        try {
            console.log('Sending message:', { text: text.trim(), userId, userName, chatId });

            // Add message to subcollection
            const messageData = {
                text: text.trim(),
                userId,
                userName,
                timestamp: serverTimestamp(),
                chatId
            };

            console.log('Adding message document:', messageData);
            const docRef = await addDoc(collection(db, 'chats', chatId, 'messages'), messageData);
            console.log('Message document created with ID:', docRef.id);

            console.log('Message sent successfully');

            // Update chat's last message
            await updateDoc(doc(db, 'chats', chatId), {
                lastMessage: text.trim(),
                lastMessageTime: serverTimestamp()
            });

            console.log('Chat updated with last message');
        } catch (error) {
            console.error('Error sending message:', error);
            throw error;
        }
    };

    return {
        messages,
        loading,
        sendMessage
    };
};