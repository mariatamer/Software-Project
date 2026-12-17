// =====================================================
// KHAYT · js/auth.js
// Authentication layer.
//
// TEMPORARY DEMO VERSION: accounts are kept in the browser.
// In Phase 4 the INSIDE of these functions is replaced with
// Firebase Authentication. The names, parameters and error
// codes stay the same, so the pages do not change.
//
// This file must NOT import main.js (main.js imports this).
// =====================================================

const USERS_KEY = "khayt_demo_users";
const SESSION_KEY = "khayt_demo_session";

// Same shape as Firebase errors: error.code === "auth/..."
class AuthError extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
}

/* ---------- Small helpers ---------- */
function readUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  } catch (error) {
    return [];
  }
}

function writeUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// Turns a password into a long scrambled text (a "hash"), so the
// password itself is never saved. crypto.subtle is built into the browser.
async function sha256(text) {
  const bytes = new TextEncoder().encode(text);
  const buffer = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function publicUser(user) {
  return { uid: user.uid, fullName: user.fullName, email: user.email, phone: user.phone };
}

// Tells every page that the signed-in user changed
function notify() {
  window.dispatchEvent(new CustomEvent("khayt-auth"));
}

/* ---------- The functions the pages use ---------- */

// Who is signed in right now? (an object, or null)
export function getCurrentUser() {
  const uid = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
  if (!uid) return null;
  const user = readUsers().find((u) => u.uid === uid);
  return user ? publicUser(user) : null;
}

// Runs callback now, and again whenever the user signs in or out
export function onAuthChange(callback) {
  callback(getCurrentUser());
  window.addEventListener("khayt-auth", () => callback(getCurrentUser()));
  window.addEventListener("storage", () => callback(getCurrentUser()));
}

export async function registerUser({ fullName, email, phone = "", password }) {
  const users = readUsers();
  const cleanEmail = email.trim().toLowerCase();

  if (users.some((u) => u.email === cleanEmail)) {
    throw new AuthError("auth/email-already-in-use");
  }

  const user = {
    uid: crypto.randomUUID(),
    fullName: fullName.trim(),
    email: cleanEmail,
    phone: phone.trim(),
    passwordHash: await sha256(password),
    createdAt: Date.now(),
  };
  users.push(user);
  writeUsers(users);

  sessionStorage.setItem(SESSION_KEY, user.uid);   // signed in until the tab closes
  notify();
  return publicUser(user);
}

// remember = true keeps you signed in after the browser closes
export async function loginUser(email, password, remember = false) {
  const cleanEmail = email.trim().toLowerCase();
  const user = readUsers().find((u) => u.email === cleanEmail);

  // Same error for "no such email" and "wrong password", like Firebase
  if (!user || user.passwordHash !== (await sha256(password))) {
    throw new AuthError("auth/invalid-credential");
  }

  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
  (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, user.uid);
  notify();
  return publicUser(user);
}

export async function logoutUser() {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
  notify();
}

// Demo only: with Firebase this sends a real reset email
export async function resetPassword(email) {
  return true;
}

/* ---------- Page protection ---------- */

// Only allow redirects to our own pages, e.g. "checkout.html"
export function safeNext() {
  const next = new URLSearchParams(location.search).get("next");
  return next && /^[a-z0-9-]+\.html(\?[\w=&%.-]*)?$/i.test(next) ? next : "index.html";
}

// Call at the top of a protected page. Not signed in -> go to login.
export function requireLogin() {
  if (getCurrentUser()) return true;
  const here = location.pathname.split("/").pop() + location.search;
  location.replace("login.html?next=" + encodeURIComponent(here));
  return false;
}