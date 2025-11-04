import React, { useState, useRef, useEffect } from 'react';
import { Send, Phone, Video, MoreVertical, Paperclip, Smile } from 'lucide-react';
import { Message } from '../../types';
import './ChatArea.css';

interface ChatAreaProps {
    messages: Message[];
    currentChatName: string;
    currentUserId: string;
    onSendMessage: (text: string) => void;
    loading: boolean;
}

const ChatArea: React.FC<ChatAreaProps> = ({
    messages,
    currentChatName,
    currentUserId,
    onSendMessage,
    loading
}) => {
    const [messageText, setMessageText] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    console.log('ChatArea props:', {
        currentChatName,
        messagesCount: messages.length,
        loading,
        currentUserId
    });

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSendMessage = () => {
        if (messageText.trim()) {
            onSendMessage(messageText);
            setMessageText('');
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    const formatTime = (timestamp: any) => {
        if (!timestamp) return '';

        const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    if (!currentChatName) {
        return (
            <div className="chat-area">
                <div className="no-chat-selected">
                    <h3>Welcome to SimChat</h3>
                    <p>Click on a friend to start chatting</p>
                    <p style={{ fontSize: '0.8rem', color: '#a0aec0', marginTop: '20px' }}>
                        💡 Tip: Go to Friends tab to add friends, then come back to Chats to message them!
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="chat-area">
            <div className="chat-header">
                <div className="chat-header-info">
                    <div className="chat-header-avatar">
                        {currentChatName && currentChatName.includes('&') ? (
                            // Friend chat - show friend's initial
                            <span className="header-friend-avatar">
                                {currentChatName.split('&')[1].trim().charAt(0).toUpperCase()}
                            </span>
                        ) : (
                            // Group chat or default
                            <span className="header-group-avatar">
                                {currentChatName ? currentChatName.charAt(0).toUpperCase() : 'D'}
                            </span>
                        )}
                    </div>
                    <div className="chat-header-text">
                        <h3>{currentChatName}</h3>
                        <span className="online-status">
                            <span className="status-dot"></span>
                            {currentChatName && currentChatName.includes('&') ?
                                'Last seen recently' :
                                'Online'
                            }
                        </span>
                    </div>
                </div>
                <div className="chat-actions">
                    <button className="action-btn">
                        <Phone size={18} />
                    </button>
                    <button className="action-btn">
                        <Video size={18} />
                    </button>
                    <button className="action-btn">
                        <MoreVertical size={18} />
                    </button>
                </div>
            </div>

            <div className="messages-container">
                {loading ? (
                    <div className="loading">Loading messages...</div>
                ) : (
                    <>
                        {messages.map((message) => (
                            <div
                                key={message.id}
                                className={`message ${message.userId === currentUserId ? 'sent' : 'received'}`}
                            >
                                <div className="message-avatar">
                                    {message.userName.charAt(0).toUpperCase()}
                                </div>
                                <div className="message-content">
                                    <div className="message-header">
                                        <span className="sender-name">{message.userName}</span>
                                        <span className="message-time">
                                            {formatTime(message.timestamp)}
                                        </span>
                                    </div>
                                    <p>{message.text}</p>
                                </div>
                            </div>
                        ))}
                        <div ref={messagesEndRef} />
                    </>
                )}
            </div>

            <div className="message-input-container">
                <div className="message-input-wrapper">
                    <button className="attachment-btn">
                        <Paperclip size={18} />
                    </button>
                    <input
                        type="text"
                        placeholder="Type your message..."
                        value={messageText}
                        onChange={(e) => setMessageText(e.target.value)}
                        onKeyPress={handleKeyPress}
                        className="message-input"
                    />
                    <button className="emoji-btn">
                        <Smile size={18} />
                    </button>
                    <button
                        className="send-btn"
                        onClick={handleSendMessage}
                        disabled={!messageText.trim()}
                    >
                        <Send size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ChatArea;