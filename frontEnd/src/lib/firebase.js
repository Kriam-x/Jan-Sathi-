import { initializeApp, getApps } from "firebase/app";
import { getAuth, RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyAVR21_4bwiX--44FHaNOPAsyiKhJmde2w",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "thalairaj-b45f2.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "thalairaj-b45f2",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "thalairaj-b45f2.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "111527061194",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:111527061194:web:3eb0117b3f740da59e7633"
};

// Initialize Firebase App singleton
const app = !getApps().length ? initializeApp(firebaseConfig) : getApps()[0];
export const auth = getAuth(app);

// In-memory confirmation result cache across route navigation
let currentConfirmationResult = null;

export function setConfirmationResult(result) {
  currentConfirmationResult = result;
  if (typeof window !== "undefined") {
    window.__firebaseConfirmationResult = result;
  }
}

export function getConfirmationResult() {
  return currentConfirmationResult || (typeof window !== "undefined" ? window.__firebaseConfirmationResult : null);
}

/**
 * Creates or retrieves a RecaptchaVerifier instance.
 * 
 * @param {string} containerId - DOM element ID
 * @returns {RecaptchaVerifier}
 */
export function getOrCreateRecaptcha(containerId = "recaptcha-container") {
  if (typeof window === "undefined") return null;

  // Always clear stale verifier instance to prevent "element has been removed" errors in React
  if (window.recaptchaVerifier) {
    try {
      window.recaptchaVerifier.clear();
    } catch (e) {
      // Ignore
    }
    window.recaptchaVerifier = null;
  }

  const container = document.getElementById(containerId) || document.body;

  window.recaptchaVerifier = new RecaptchaVerifier(auth, container, {
    size: "invisible",
    callback: () => {
      // reCAPTCHA solved
    }
  });

  return window.recaptchaVerifier;
}

export const setupRecaptcha = getOrCreateRecaptcha;

/**
 * Sends a phone verification OTP code via Firebase Auth.
 * 
 * @param {string} phoneNumber - E.164 formatted phone number (e.g. +919876543210)
 * @returns {Promise<Object>} confirmationResult
 */
export async function sendFirebaseOtp(phoneNumber) {
  const verifier = getOrCreateRecaptcha("recaptcha-container");
  const result = await signInWithPhoneNumber(auth, phoneNumber, verifier);
  setConfirmationResult(result);
  return result;
}
