# LiteBlog - React Native Blogging App

A modern React Native blogging application with full CRUD functionality, built with Firebase Authentication and Firestore database.

## Features

- 🔐 **Firebase Authentication** - Secure user authentication (Sign up, Sign in, Logout)
- ✍️ **Blog CRUD Operations** - Create, Read, Update, and Delete text-based posts
- ❤️ **Reactions** - Readers can like and comment on any post, but only authors can edit/delete
- 📱 **Modern UI** - Clean and intuitive user interface
- 🔄 **Pull-to-refresh** - Quickly refresh the feed
- 🌈 **Animated Auth Screens** - Gradient background animation on login & signup
- 👤 **User-scoped Actions** - Authors manage their own content; everyone can react

## Step-by-step Checklist

1. `npm install` (installs dependencies, including Expo SDK 54)
2. Configure Firebase (Authentication + Firestore) and paste the config into `config/firebase.js`
3. Update Firestore security rules (snippet below)
4. Run `npx expo start -c` and open the app in Expo Go or an emulator
5. Sign up/in, create a post, then like/comment from the detail view

## Prerequisites

Before you begin, ensure you have the following installed:

- Node.js (v14 or higher)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- Firebase account and project

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

or

```bash
yarn install
```

### 2. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select an existing one
3. Enable Authentication:
   - Authentication → Sign-in method → enable “Email/Password”
4. Create a Firestore Database:
   - Firestore Database → “Create database” → start in test mode (or set custom rules)
5. Get your Firebase configuration:
   - Project Settings → General → “Your apps”
   - Click the Web icon (`</>`) to register an app and copy the config object

### 3. Configure Firebase

Open `config/firebase.js` and replace the placeholder values with your Firebase configuration:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

### 4. Firestore Security Rules (Recommended)

Update **Firestore → Rules** to secure blogs, likes, and comments:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /blogs/{blogId} {
      // Allow read access to all authenticated users
      allow read: if request.auth != null;
      
      // Allow create to authenticated users
      allow create: if request.auth != null 
        && request.resource.data.authorId == request.auth.uid;
      
      // Allow update/delete only to the blog author
      allow update, delete: if request.auth != null 
        && resource.data.authorId == request.auth.uid;
    }

    match /blogLikes/{likeId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null
        && request.resource.data.userId == request.auth.uid;
      allow delete: if request.auth != null
        && resource.data.userId == request.auth.uid;
    }

    match /blogComments/{commentId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null
        && request.resource.data.authorId == request.auth.uid;
      allow delete: if request.auth != null
        && resource.data.authorId == request.auth.uid;
    }
  }
}
```

### 5. Run the App

```bash
npm start
```

or

```bash
expo start
```

Then:
- Press `a` for Android emulator
- Press `i` for iOS simulator
- Scan QR code with Expo Go app on your physical device

## Project Structure

```
LiteBlog/
├── App.js                 # Main app component with navigation
├── config/
│   └── firebase.js        # Firebase configuration (Auth + Firestore)
├── services/
│   ├── authService.js     # Authentication service
│   └── blogService.js     # Blog CRUD plus likes & comments
├── screens/
│   ├── LoginScreen.js     # Login screen
│   ├── SignupScreen.js    # Sign up screen
│   ├── BlogListScreen.js  # List all blogs with reaction counts
│   ├── BlogDetailScreen.js # View single blog w/ reactions
│   ├── CreateBlogScreen.js # Create new blog
│   └── EditBlogScreen.js  # Edit existing blog
├── package.json
└── README.md
```

## Usage

### Authentication

1. **Sign Up**: Create a new account with email and password
2. **Sign In**: Login with your credentials
3. **Logout**: Tap the "Logout" button in the header

### Blog Management & Reactions

1. **View Blogs**: All posts show excerpts plus like/comment counts
2. **Create Blog**: Tap the "+" FAB and add your text content
3. **View Details**: Tap a card to see the full post, likes, and comments
4. **React**: Tap **Like** to toggle your reaction; add comments from the detail screen
5. **Edit/Delete**: Only visible on your own posts

## Technologies Used

- **React Native** - Mobile app framework
- **Expo** - Development platform
- **Firebase Authentication** - User authentication
- **Cloud Firestore** - NoSQL database
- **React Navigation** - Navigation library

## Features in Detail

### Authentication
- Email/password authentication
- Secure session management
- Automatic navigation based on auth state

### Blog CRUD
- **Create**: Add new blog posts with title and long-form text
- **Read**: View all blogs or individual blog details, including likes/comments
- **Update**: Edit text on your own posts
- **Delete**: Remove your own blog posts

### Reactions
- **Likes**: Each user can like/unlike any post once; like counts stay in sync
- **Comments**: Authenticated users can leave comments; counts update instantly

### User Experience
- Pull-to-refresh on blog list
- Loading indicators for network actions
- Error handling with alerts + confirmation dialogs
- Only authors can edit/delete their blogs, but everyone can react

## Troubleshooting

### Firebase Connection Issues
- Verify your Firebase configuration in `config/firebase.js`
- Check that Authentication and Firestore are enabled in Firebase Console
- Ensure your Firebase project is active

### Navigation Issues
- Make sure all dependencies are installed: `npm install`
- Clear cache: `expo start -c`

### Build Issues
- Delete `node_modules` and reinstall: `rm -rf node_modules && npm install`
- Clear Expo cache: `expo start -c`

## Future Enhancements

- Rich text editor for posts
- Categories/tags for browsing
- Search functionality
- User profiles
- Optional media uploads backed by a third-party storage provider
- Push notifications for new comments/likes

## License

This project is open source and available for personal and commercial use.

## Support

For issues and questions, please check the Firebase documentation or React Native/Expo documentation.

