# SimChat React - Real-time Chat App with Firebase

A modern, real-time chat application built with React, TypeScript, and Firebase. Features seamless communication with beautiful UI and real-time messaging.

## Features

- **Real-time Messaging**: Instant message delivery using Firebase Firestore
- **Multiple Chat Rooms**: Create and join different chat rooms
- **Anonymous Authentication**: Quick sign-in with Firebase Auth
- **Modern UI**: Clean, responsive design with smooth animations
- **TypeScript**: Full type safety and better development experience
- **Real-time Updates**: Live chat updates without page refresh

## Tech Stack

- **Frontend**: React 18 + TypeScript
- **Backend**: Firebase (Firestore + Auth)
- **Styling**: CSS3 with modern features
- **Icons**: Lucide React
- **Routing**: React Router DOM

## Setup Instructions

### 1. Firebase Configuration

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable Firestore Database
4. Enable Authentication (Anonymous sign-in)
5. Copy your Firebase config

### 2. Update Firebase Config

Edit `src/firebase/config.ts` with your Firebase configuration:

```typescript
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-app-id"
};
```

### 3. Firestore Security Rules

Set up these security rules in Firebase Console:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow authenticated users to read/write chats they participate in
    match /chats/{chatId} {
      allow read, write: if request.auth != null && 
        request.auth.uid in resource.data.participants;
      allow create: if request.auth != null;
      
      // Allow reading/writing messages in chats user participates in
      match /messages/{messageId} {
        allow read, write: if request.auth != null;
      }
    }
  }
}
```

### 4. Install and Run

```bash
# Install dependencies
npm install

# Start development server
npm start
```

## Project Structure

```
src/
├── components/
│   ├── Auth/
│   │   ├── Login.tsx
│   │   └── Login.css
│   ├── Chat/
│   │   ├── ChatArea.tsx
│   │   └── ChatArea.css
│   └── Sidebar/
│       ├── Sidebar.tsx
│       └── Sidebar.css
├── hooks/
│   ├── useAuth.ts
│   ├── useChats.ts
│   └── useMessages.ts
├── firebase/
│   └── config.ts
├── types/
│   └── index.ts
├── App.tsx
├── App.css
└── index.tsx
```

## Key Features Explained

### Real-time Messaging
- Uses Firestore's `onSnapshot` for real-time updates
- Messages are stored in subcollections for better organization
- Automatic scrolling to latest messages

### Chat Management
- Create new chat rooms dynamically
- Join existing chats
- Real-time participant management

### Authentication
- Anonymous sign-in for quick access
- User state management with React hooks
- Secure authentication with Firebase Auth

## Customization

### Styling
- Modify CSS files in component folders
- Change color scheme in CSS variables
- Update gradients and animations

### Features
- Add emoji picker
- Implement file sharing
- Add user profiles
- Create private messaging

## Deployment

### Firebase Hosting
```bash
npm run build
npm install -g firebase-tools
firebase login
firebase init hosting
firebase deploy
```

### Other Platforms
- Vercel: Connect GitHub repo for auto-deployment
- Netlify: Drag and drop build folder
- GitHub Pages: Use gh-pages package

## Contributing

1. Fork the repository
2. Create feature branch
3. Make changes
4. Test thoroughly
5. Submit pull request

## License

MIT License - feel free to use for personal and commercial projects.

## Support

For issues and questions:
- Check Firebase documentation
- Review React TypeScript guides
- Open GitHub issues for bugs