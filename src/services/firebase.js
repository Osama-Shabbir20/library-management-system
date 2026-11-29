// ============================================================
// FIREBASE CONFIGURATION
// Gwadar Digital Library Management System
// ============================================================

import { initializeApp } from "firebase/app";

import {
  getAuth,
  onAuthStateChanged,
} from "firebase/auth";

import {
  getFirestore,
} from "firebase/firestore";

import {
  getStorage,
} from "firebase/storage";

// ============================================================
// FIREBASE CONFIG
// ============================================================
//
// IMPORTANT:
// Replace the values below with the configuration
// from your Firebase project.
//
// Firebase Console:
// Project Settings
// → Your apps
// → Web app
// → Firebase SDK setup and configuration
//
// ============================================================

const firebaseConfig = {
  apiKey: "AIzaSyDj4INBk-YXT_xN8fT4-1H8jkCLwCZYEqM",
  authDomain: "gwadar-digital-library.firebaseapp.com",
  projectId: "gwadar-digital-library",
  storageBucket: "gwadar-digital-library.firebasestorage.app",
  messagingSenderId: "548721524648",
  appId: "1:548721524648:web:f6087665a61c0ca247e79d",
};

// ============================================================
// INITIALIZE FIREBASE
// ============================================================

const app = initializeApp(firebaseConfig);

// ============================================================
// FIREBASE AUTHENTICATION
// ============================================================

export const auth = getAuth(app);

// ============================================================
// FIRESTORE DATABASE
// ============================================================

export const db = getFirestore(app);

// ============================================================
// FIREBASE STORAGE
// ============================================================

export const storage = getStorage(app);

// ============================================================
// AUTH STATE LISTENER
// ============================================================
//
// This can be used by the application to know whether
// an administrator is logged in.
//
// ============================================================

export const subscribeToAuth = (callback) => {
  return onAuthStateChanged(auth, callback);
};

// ============================================================
// EXPORT FIREBASE APP
// ============================================================

export default app;