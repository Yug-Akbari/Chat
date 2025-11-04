# SimChat Setup Instructions

## Firebase Configuration Required

### 1. Enable Email/Password Authentication
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project (`projchating`)
3. Navigate to **Authentication** → **Sign-in method**
4. Click on **Email/Password**
5. Enable the first toggle (Email/Password)
6. Click **Save**

### 2. Deploy Firestore Security Rules
You need to deploy the security rules to allow the app to work:

**Option A: Using Firebase CLI (Recommended)**
```bash
npm install -g firebase-tools
firebase login
firebase init firestore
firebase deploy --only firestore:rules
```

**Option B: Manual Setup in Console**
1. Go to Firebase Console → Firestore Database → Rules
2. Copy the contents of `firestore.rules` file
3. Paste it in the rules editor
4. Click **Publish**

### Firestore Collections
The app will automatically create these collections:
- `users` - User profiles with username#ID format
- `friends` - Friend relationships
- `friendRequests` - Pending friend requests
- `chats` - Chat rooms
- `messages` - Chat messages

## New Features

### User System
- Users now have a username#ID format (e.g., John#1234)
- Each user gets a unique 4-digit hash ID
- Users can share their full ID for friend requests

### Friend System
- Send friend requests using username#ID
- Accept/reject incoming requests
- Start private chats with friends
- View all friends in the Friends tab

### Navigation
- Toggle between Chats and Friends views
- Create group chats in the Chats view
- Manage friends and requests in the Friends view

## Usage
1. Sign up with email, password, and username
2. Get your unique ID (Username#1234) 
3. Search for friends by their username (no # needed)
4. Send friend requests to users you find
5. Accept incoming friend requests
6. Start private chats with your friends!

## How Friend Search Works
- Users search by username only (e.g., "John")
- System shows all users with that username and their full IDs
- User can send friend request to the specific person they want
- No need to know the exact #ID - just the username!