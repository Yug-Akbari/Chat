import React, { useState } from 'react';
import { UserPlus, Users, Check, X, Search } from 'lucide-react';
import { useFriends } from '../../hooks/useFriends';
import './Friends.css';

interface FriendsProps {
    currentUserId: string;
    currentUserFullId: string;
    onStartChat: (friendId: string, friendName: string) => void;
}

const Friends: React.FC<FriendsProps> = ({ currentUserId, currentUserFullId, onStartChat }) => {
    const { friends, friendRequests, searchUsers, sendFriendRequest, acceptFriendRequest, rejectFriendRequest } = useFriends(currentUserId);
    const [searchUsername, setSearchUsername] = useState('');
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState<'friends' | 'requests' | 'add'>('friends');
    const [showResults, setShowResults] = useState(false);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!searchUsername.trim()) return;

        setLoading(true);
        setError('');

        try {
            console.log('Starting search for:', searchUsername.trim());
            const results = await searchUsers(searchUsername.trim());
            console.log('Raw search results:', results);

            // Filter out current user and existing friends
            const filteredResults = results.filter((user: any) =>
                user.id !== currentUserId &&
                !friends.some(friend => friend.friendId === user.id)
            );
            console.log('Filtered results:', filteredResults);

            setSearchResults(filteredResults);
            setShowResults(true);
            if (filteredResults.length === 0) {
                setError('No users found with that username');
            }
        } catch (error: any) {
            console.error('Search error:', error);
            setError(error.message || 'Failed to search users');
        } finally {
            setLoading(false);
        }
    };

    const handleSendRequest = async (targetUserId: string, targetFullId: string) => {
        setLoading(true);
        setError('');

        try {
            await sendFriendRequest(targetUserId, targetFullId, currentUserFullId);
            setSearchUsername('');
            setSearchResults([]);
            setShowResults(false);
            setError('');
        } catch (error: any) {
            setError(error.message || 'Failed to send friend request');
        } finally {
            setLoading(false);
        }
    };

    const handleAcceptRequest = async (requestId: string, request: any) => {
        try {
            await acceptFriendRequest(requestId, request);
        } catch (error: any) {
            setError(error.message || 'Failed to accept request');
        }
    };

    const handleRejectRequest = async (requestId: string) => {
        try {
            await rejectFriendRequest(requestId);
        } catch (error: any) {
            setError(error.message || 'Failed to reject request');
        }
    };

    return (
        <div className="friends-container">
            <div className="friends-header">
                <h2>Friends</h2>
                <div className="friends-tabs">
                    <button
                        className={`tab-button ${activeTab === 'friends' ? 'active' : ''}`}
                        onClick={() => setActiveTab('friends')}
                    >
                        <Users size={16} />
                        Friends ({friends.length})
                    </button>
                    <button
                        className={`tab-button ${activeTab === 'requests' ? 'active' : ''}`}
                        onClick={() => setActiveTab('requests')}
                    >
                        <UserPlus size={16} />
                        Requests ({friendRequests.length})
                    </button>
                    <button
                        className={`tab-button ${activeTab === 'add' ? 'active' : ''}`}
                        onClick={() => setActiveTab('add')}
                    >
                        <Search size={16} />
                        Add Friend
                    </button>
                </div>
            </div>

            {error && <div className="error-message">{error}</div>}

            <div className="friends-content">
                {activeTab === 'friends' && (
                    <div className="friends-list">
                        {friends.length === 0 ? (
                            <div className="empty-state">
                                <Users size={48} />
                                <p>No friends yet</p>
                                <p>Add friends to start chatting!</p>
                            </div>
                        ) : (
                            friends.map(friend => (
                                <div key={friend.id} className="friend-item">
                                    <div className="friend-info">
                                        <div className="friend-avatar">
                                            {friend.friendUsername.charAt(0).toUpperCase()}
                                        </div>
                                        <div className="friend-details">
                                            <h4>{friend.friendFullId}</h4>
                                            <p>@{friend.friendUsername}</p>
                                        </div>
                                    </div>
                                    <button
                                        className="chat-button"
                                        onClick={() => onStartChat(friend.friendId, friend.friendFullId)}
                                    >
                                        Chat
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {activeTab === 'requests' && (
                    <div className="requests-list">
                        {friendRequests.length === 0 ? (
                            <div className="empty-state">
                                <UserPlus size={48} />
                                <p>No friend requests</p>
                            </div>
                        ) : (
                            friendRequests.map(request => (
                                <div key={request.id} className="request-item">
                                    <div className="request-info">
                                        <div className="friend-avatar">
                                            {request.fromUserFullId.charAt(0).toUpperCase()}
                                        </div>
                                        <div className="request-details">
                                            <h4>{request.fromUserFullId}</h4>
                                            <p>wants to be your friend</p>
                                        </div>
                                    </div>
                                    <div className="request-actions">
                                        <button
                                            className="accept-button"
                                            onClick={() => handleAcceptRequest(request.id, request)}
                                        >
                                            <Check size={16} />
                                        </button>
                                        <button
                                            className="reject-button"
                                            onClick={() => handleRejectRequest(request.id)}
                                        >
                                            <X size={16} />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {activeTab === 'add' && (
                    <div className="add-friend">
                        <div className="add-friend-info">
                            <h3>Add Friend</h3>
                            <p>Search for friends by their username</p>
                            <p className="id-format">Just enter their username (without #)</p>
                        </div>

                        <form onSubmit={handleSearch} className="add-friend-form">
                            <div className="form-group">
                                <input
                                    type="text"
                                    placeholder="Enter username (e.g., John)"
                                    value={searchUsername}
                                    onChange={(e) => setSearchUsername(e.target.value)}
                                    className="form-input"
                                    required
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={loading || !searchUsername.trim()}
                                className="send-request-button"
                            >
                                {loading ? 'Searching...' : 'Search Users'}
                            </button>
                        </form>

                        {showResults && (
                            <div className="search-results">
                                <h4>Search Results:</h4>
                                {searchResults.length === 0 ? (
                                    <p className="no-results">No users found with that username</p>
                                ) : (
                                    <div className="results-list">
                                        {searchResults.map((user: any) => (
                                            <div key={user.id} className="result-item">
                                                <div className="result-info">
                                                    <div className="friend-avatar">
                                                        {user.username.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div className="result-details">
                                                        <h4>{user.fullId}</h4>
                                                        <p>@{user.username}</p>
                                                    </div>
                                                </div>
                                                <button
                                                    className="add-button"
                                                    onClick={() => handleSendRequest(user.id, user.fullId)}
                                                    disabled={loading}
                                                >
                                                    Add Friend
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="your-id">
                            <h4>Your ID:</h4>
                            <div className="id-display">
                                <span>{currentUserFullId}</span>
                                <button
                                    onClick={() => navigator.clipboard.writeText(currentUserFullId)}
                                    className="copy-button"
                                >
                                    Copy
                                </button>
                            </div>
                            <p className="share-note">Share this ID with friends so they can find you!</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Friends;