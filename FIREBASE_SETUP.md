# BOOKHAVEN — Firebase Setup Guide

BOOKHAVEN currently runs in **Local Mode** (data stored on this device via `localStorage`), because Firebase provisioning was declined during setup.

To enable cloud authentication (Email/Password & Google Sign-In), private Cloud Firestore sync, and Firebase Storage for uploaded covers and profile photos:

## 1. Create a Firebase Project
1. Go to the [Firebase Console](https://console.firebase.google.com/) and create a new project.
2. Enable **Authentication** → Sign-in methods: **Email/Password** and **Google**.
3. Create a **Cloud Firestore** database.
4. Enable **Firebase Storage** (optional, for uploaded book covers and avatars).

## 2. Environment Variables
Create a `.env` file at the project root using your Firebase web app config:

```env
VITE_FIREBASE_API_KEY="your-api-key"
VITE_FIREBASE_AUTH_DOMAIN="your-project.firebaseapp.com"
VITE_FIREBASE_PROJECT_ID="your-project-id"
VITE_FIREBASE_STORAGE_BUCKET="your-project.firebasestorage.app"
VITE_FIREBASE_MESSAGING_SENDER_ID="your-sender-id"
VITE_FIREBASE_APP_ID="your-app-id"
```

## 3. Recommended Firestore Data Structure
```text
users/{userId}
users/{userId}/books/{bookId}
users/{userId}/journal/{entryId}
users/{userId}/quotes/{quoteId}
users/{userId}/collections/{collectionId}
users/{userId}/playlists/{playlistId}
users/{userId}/achievements/{achievementId}
```

## 4. Recommended Firestore Security Rules
```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if false;
    }

    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;

      match /{subcollection}/{docId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
  }
}
```
