export interface Message {
    id: string;
    text: string;
    userId: string;
    userName: string;
    timestamp: any;
    chatId: string;
}

export interface Chat {
    id: string;
    name: string;
    lastMessage?: string;
    lastMessageTime?: any;
    members: string[];
}

export interface User {
    uid: string;
    displayName: string;
    email: string;
    photoURL?: string;
}