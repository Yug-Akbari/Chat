import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, addDoc, updateDoc, doc, getDocs, getDoc } from 'firebase/firestore';
import { db } from '../firebase/config';

export interface FriendRequest {
    id: string;
    fromUserId: string;
    fromUserFullId: string;
    toUserId: string;
    toUserFullId: string;
    status: 'pending' | 'accepted' | 'rejected';
    createdAt: Date;
}

export interface Friend {
    id: string;
    userId: string;
    friendId: string;
    friendFullId: string;
    friendUsername: string;
    createdAt: Date;
}

export const useFriends = (currentUserId?: string) => {
    const [friends, setFriends] = useState<Friend[]>([]);
    const [friendRequests, setFriendRequests] = useState<FriendRequest[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!currentUserId) {
            setLoading(false);
            return;
        }

        // Listen to friends
        const friendsQuery = query(
            collection(db, 'friends'),
            where('userId', '==', currentUserId)
        );

        const unsubscribeFriends = onSnapshot(friendsQuery, (snapshot) => {
            const friendsData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                createdAt: doc.data().createdAt?.toDate() || new Date()
            })) as Friend[];
            setFriends(friendsData);
        });

        // Listen to incoming friend requests
        const requestsQuery = query(
            collection(db, 'friendRequests'),
            where('toUserId', '==', currentUserId),
            where('status', '==', 'pending')
        );

        const unsubscribeRequests = onSnapshot(requestsQuery, (snapshot) => {
            const requestsData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                createdAt: doc.data().createdAt?.toDate() || new Date()
            })) as FriendRequest[];
            setFriendRequests(requestsData);
            setLoading(false);
        });

        return () => {
            unsubscribeFriends();
            unsubscribeRequests();
        };
    }, [currentUserId]);

    const searchUsers = async (username: string) => {
        try {
            console.log('Searching for username:', username);
            const usersQuery = query(
                collection(db, 'users'),
                where('username', '==', username)
            );

            const usersSnapshot = await getDocs(usersQuery);
            console.log('Search results count:', usersSnapshot.docs.length);

            const results = usersSnapshot.docs.map(doc => {
                const data = doc.data();
                console.log('Found user:', data);
                return {
                    id: doc.id,
                    ...data
                };
            });

            return results;
        } catch (error) {
            console.error('Error searching users:', error);
            throw error;
        }
    };

    const sendFriendRequest = async (targetUserId: string, targetFullId: string, currentUserFullId: string) => {
        if (!currentUserId) return;

        try {
            // Check if already friends
            const existingFriendQuery = query(
                collection(db, 'friends'),
                where('userId', '==', currentUserId),
                where('friendId', '==', targetUserId)
            );

            const existingFriend = await getDocs(existingFriendQuery);
            if (!existingFriend.empty) {
                throw new Error('Already friends with this user');
            }

            // Check if request already exists
            const existingRequestQuery = query(
                collection(db, 'friendRequests'),
                where('fromUserId', '==', currentUserId),
                where('toUserId', '==', targetUserId),
                where('status', '==', 'pending')
            );

            const existingRequest = await getDocs(existingRequestQuery);
            if (!existingRequest.empty) {
                throw new Error('Friend request already sent');
            }

            // Create friend request
            await addDoc(collection(db, 'friendRequests'), {
                fromUserId: currentUserId,
                fromUserFullId: currentUserFullId,
                toUserId: targetUserId,
                toUserFullId: targetFullId,
                status: 'pending',
                createdAt: new Date()
            });

        } catch (error) {
            console.error('Error sending friend request:', error);
            throw error;
        }
    };

    const acceptFriendRequest = async (requestId: string, request: FriendRequest) => {
        if (!currentUserId) return;

        try {
            // Update request status
            await updateDoc(doc(db, 'friendRequests', requestId), {
                status: 'accepted'
            });

            // Get friend user data
            const friendUserDoc = await getDoc(doc(db, 'users', request.fromUserId));
            const friendUserData = friendUserDoc.data();

            // Add to both users' friends list
            await addDoc(collection(db, 'friends'), {
                userId: currentUserId,
                friendId: request.fromUserId,
                friendFullId: request.fromUserFullId,
                friendUsername: friendUserData?.username || 'Unknown',
                createdAt: new Date()
            });

            // Get current user data
            const currentUserDoc = await getDoc(doc(db, 'users', currentUserId));
            const currentUserData = currentUserDoc.data();

            await addDoc(collection(db, 'friends'), {
                userId: request.fromUserId,
                friendId: currentUserId,
                friendFullId: request.toUserFullId,
                friendUsername: currentUserData?.username || 'Unknown',
                createdAt: new Date()
            });

        } catch (error) {
            console.error('Error accepting friend request:', error);
            throw error;
        }
    };

    const rejectFriendRequest = async (requestId: string) => {
        try {
            await updateDoc(doc(db, 'friendRequests', requestId), {
                status: 'rejected'
            });
        } catch (error) {
            console.error('Error rejecting friend request:', error);
            throw error;
        }
    };

    return {
        friends,
        friendRequests,
        loading,
        searchUsers,
        sendFriendRequest,
        acceptFriendRequest,
        rejectFriendRequest
    };
};