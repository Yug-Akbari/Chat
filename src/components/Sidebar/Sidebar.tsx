import React, { useState } from 'react';
import { MessageCircle, Plus, LogOut, Users } from 'lucide-react';
import { Chat } from '../../types';
import './Sidebar.css';

interface SidebarProps {
    chats: Chat[];
    selectedChatId: string | null;
    onChatSelect: (chatId: string) => void;
    onCreateChat: (name: string) => void;
    onLogout: () => void;
    userName: string;
    currentView: 'chats' | 'friends';
    onViewChange: (view: 'chats' | 'friends') => void;
    onStartChat: (friendId: string, friendName: string) => void;
    friends: any[];
}

const Sidebar: React.FC<SidebarProps> = ({
    chats,
    selectedChatId,
    onChatSelect,
    onCreateChat,
    onLogout,
    userName,
    currentView,
    onViewChange,
    onStartChat,
    friends
}) => {
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newChatName, setNewChatName] = useState('');

    const handleCreateChat = () => {
        if (newChatName.trim()) {
            onCreateChat(newChatName.trim());
            setNewChatName('');
            setShowCreateModal(false);
        }
    };

    const formatTime = (timestamp: any) => {
        if (!timestamp) return '';

        const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
        const now = new Date();
        const diff = now.getTime() - date.getTime();

        if (diff < 60000) return 'now';
        if (diff < 3600000) return `${Math.floor(diff / 60000)}m`;
        if (diff < 86400000) return `${Math.floor(diff / 3600000)}h`;

        return date.toLocaleDateString();
    };

    return (
        <div className="sidebar">
            <div className="sidebar-header">
                <div className="sidebar-title">
                    <MessageCircle size={24} />
                    <h2>SimChat</h2>
                </div>
                {currentView === 'chats' && (
                    <button
                        className="new-chat-btn"
                        onClick={() => setShowCreateModal(true)}
                    >
                        <Plus size={20} />
                    </button>
                )}
            </div>

            <div className="view-tabs">
                <button
                    className={`view-tab ${currentView === 'chats' ? 'active' : ''}`}
                    onClick={() => onViewChange('chats')}
                >
                    <MessageCircle size={16} />
                    Chats
                </button>
                <button
                    className={`view-tab ${currentView === 'friends' ? 'active' : ''}`}
                    onClick={() => onViewChange('friends')}
                >
                    <Users size={16} />
                    Friends
                </button>
            </div>

            {currentView === 'chats' && (
                <div className="chat-list">
                    {friends.length === 0 ? (
                        <div className="empty-friends">
                            <Users size={48} />
                            <p>No friends yet</p>
                            <p>Go to Friends tab to add friends!</p>
                        </div>
                    ) : (
                        friends.map((friend) => {
                            // Find the chat with this friend
                            const friendChat = chats.find(chat =>
                                chat.members &&
                                chat.members.length === 2 &&
                                chat.members.includes(friend.friendId)
                            );

                            return (
                                <div
                                    key={friend.id}
                                    className={`chat-item ${friendChat && selectedChatId === friendChat.id ? 'active' : ''}`}
                                    onClick={() => onStartChat(friend.friendId, friend.friendFullId)}
                                >
                                    <div className="chat-avatar">
                                        <span className="friend-avatar">
                                            {friend.friendUsername.charAt(0).toUpperCase()}
                                        </span>
                                    </div>
                                    <div className="chat-info">
                                        <h4>{friend.friendFullId}</h4>
                                        <p>{friendChat?.lastMessage || 'Start a conversation'}</p>
                                    </div>
                                    <span className="chat-time">
                                        {friendChat && formatTime(friendChat.lastMessageTime)}
                                    </span>
                                </div>
                            );
                        })
                    )}
                </div>
            )}

            <div className="sidebar-footer">
                <div className="user-info">
                    <div className="user-avatar">
                        {userName.charAt(0).toUpperCase()}
                    </div>
                    <span>{userName}</span>
                </div>
                <button className="logout-btn" onClick={onLogout}>
                    <LogOut size={18} />
                </button>
            </div>

            {showCreateModal && (
                <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <h3>Create New Chat</h3>
                        <input
                            type="text"
                            placeholder="Enter chat name..."
                            value={newChatName}
                            onChange={(e) => setNewChatName(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleCreateChat()}
                            autoFocus
                        />
                        <div className="modal-actions">
                            <button onClick={() => setShowCreateModal(false)}>Cancel</button>
                            <button onClick={handleCreateChat} disabled={!newChatName.trim()}>
                                Create
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Sidebar;