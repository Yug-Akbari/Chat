import React, { useState, useEffect } from 'react';
import { useAuth } from './hooks/useAuth';
import { useChats } from './hooks/useChats';
import { useMessages } from './hooks/useMessages';
import { useFriends } from './hooks/useFriends';
import Login from './components/Auth/Login';
import Sidebar from './components/Sidebar/Sidebar';
import ChatArea from './components/Chat/ChatArea';
import Friends from './components/Friends/Friends';
import './App.css';

function App() {
  const { user, userProfile, loading: authLoading, signIn, signUp, logout } = useAuth();
  const { chats, createChat } = useChats(user?.uid);
  const { friends } = useFriends(user?.uid);
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<'chats' | 'friends'>('chats');
  const [currentChatName, setCurrentChatName] = useState<string>('');
  const { messages, loading: messagesLoading, sendMessage } = useMessages(selectedChatId);

  const handleSendMessage = (text: string) => {
    console.log('handleSendMessage called with:', {
      text,
      user: !!user,
      selectedChatId,
      userProfile: !!userProfile
    });

    if (user && selectedChatId && userProfile) {
      console.log('Calling sendMessage with:', {
        text,
        userId: user.uid,
        userName: userProfile.fullId,
        chatId: selectedChatId
      });
      sendMessage(text, user.uid, userProfile.fullId, selectedChatId);
    } else {
      console.log('Cannot send message - missing requirements:', {
        hasUser: !!user,
        hasSelectedChatId: !!selectedChatId,
        hasUserProfile: !!userProfile
      });
    }
  };

  const handleCreateChat = async (name: string) => {
    if (user) {
      console.log('Creating chat:', name, 'with members:', [user.uid]);
      try {
        const chatId = await createChat(name, [user.uid]);
        if (chatId) {
          console.log('Auto-selecting new chat:', chatId);
          setSelectedChatId(chatId);
        }
      } catch (error) {
        console.error('Failed to create chat:', error);
      }
    }
  };

  const handleStartChatWithFriend = async (friendId: string, friendName: string) => {
    if (user && userProfile) {
      console.log('Opening chat with friend:', friendName, 'members:', [user.uid, friendId]);

      // Create a unique chat identifier for this friend pair
      const chatParticipants = [user.uid, friendId].sort(); // Sort to ensure consistent order
      const existingChat = chats.find(chat => {
        if (chat.members.length !== 2) return false;
        const chatMembers = [...chat.members].sort();
        return chatMembers[0] === chatParticipants[0] && chatMembers[1] === chatParticipants[1];
      });

      if (existingChat) {
        console.log('Opening existing chat:', existingChat.id);
        setSelectedChatId(existingChat.id);
        setCurrentChatName(existingChat.name);
        setCurrentView('chats');
      } else {
        console.log('Creating new private chat with friend');
        try {
          // Create a private chat with a clean name format
          const chatName = `${userProfile.username} & ${friendName.split('#')[0]}`;
          setCurrentChatName(chatName); // Set the name immediately
          const chatId = await createChat(chatName, [user.uid, friendId]);
          if (chatId) {
            console.log('Auto-selecting new friend chat:', chatId);
            setSelectedChatId(chatId);
          }
          setCurrentView('chats');
        } catch (error) {
          console.error('Failed to create friend chat:', error);
        }
      }
    }
  };

  const selectedChat = chats.find(chat => chat.id === selectedChatId);

  // Use the stored chat name if available, otherwise use the selected chat name
  const displayChatName = currentChatName || selectedChat?.name || '';

  // Update current chat name when selectedChatId changes
  useEffect(() => {
    if (selectedChatId && selectedChat) {
      setCurrentChatName(selectedChat.name);
    }
  }, [selectedChatId, selectedChat]);

  console.log('App state:', {
    chats: chats.length,
    selectedChatId,
    selectedChat: selectedChat?.name,
    displayChatName,
    currentView
  });

  if (authLoading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  if (!user || !userProfile) {
    return <Login onSignIn={signIn} onSignUp={signUp} loading={authLoading} />;
  }

  return (
    <div className="app-container">
      <Sidebar
        chats={chats}
        selectedChatId={selectedChatId}
        onChatSelect={setSelectedChatId}
        onCreateChat={handleCreateChat}
        onLogout={logout}
        userName={userProfile.fullId}
        currentView={currentView}
        onViewChange={setCurrentView}
        onStartChat={handleStartChatWithFriend}
        friends={friends}
      />
      {currentView === 'chats' ? (
        <ChatArea
          messages={messages}
          currentChatName={displayChatName}
          currentUserId={user.uid}
          onSendMessage={handleSendMessage}
          loading={messagesLoading}
        />
      ) : (
        <Friends
          currentUserId={user.uid}
          currentUserFullId={userProfile.fullId}
          onStartChat={handleStartChatWithFriend}
        />
      )}
    </div>
  );
}

export default App;
