/**
 * authStore.js
 * ─────────────────────────────────────────────────────────────
 * Single source of truth for admin credentials.
 * All data lives in localStorage under "alertaNet_admins".
 *
 * Each admin object:
 * {
 *   username : string,
 *   password : string,
 *   role     : "SUPER_ADMIN" | "ADMIN",
 *   email    : string   (used for reset code delivery — shown on screen here)
 * }
 */

const STORE_KEY = "alertaNet_admins";

// ── Seed default super-admin on first load ─────────────────
const seed = () => {
  if (!localStorage.getItem(STORE_KEY)) {
    localStorage.setItem(
      STORE_KEY,
      JSON.stringify([
        { username: "superadmin", password: "Admin@1234", role: "SUPER_ADMIN", email: "superadmin@alertanet.com" },
      ])
    );
  }
};

// ── Read all admins ────────────────────────────────────────
export const getAdmins = () => {
  seed();
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || []; }
  catch { return []; }
};

// ── Save all admins ────────────────────────────────────────
const saveAdmins = (list) =>
  localStorage.setItem(STORE_KEY, JSON.stringify(list));

// ── Find one admin by username (case-insensitive) ──────────
export const findAdmin = (username) =>
  getAdmins().find((a) => a.username.toLowerCase() === username.toLowerCase()) || null;

// ── Validate credentials ───────────────────────────────────
export const validateLogin = (username, password) => {
  const admin = findAdmin(username);
  return admin && admin.password === password ? admin : null;
};

// ── Update a single admin's fields ────────────────────────
// oldUsername is used to locate the record
export const updateAdmin = (oldUsername, changes) => {
  const list = getAdmins();
  const idx  = list.findIndex(
    (a) => a.username.toLowerCase() === oldUsername.toLowerCase()
  );
  if (idx === -1) return { ok: false, error: "Admin not found." };

  // If changing username, make sure it isn't taken
  if (changes.username && changes.username.toLowerCase() !== oldUsername.toLowerCase()) {
    const taken = list.some(
      (a, i) => i !== idx && a.username.toLowerCase() === changes.username.toLowerCase()
    );
    if (taken) return { ok: false, error: "That username is already taken." };
  }

  list[idx] = { ...list[idx], ...changes };
  saveAdmins(list);
  return { ok: true, admin: list[idx] };
};

// ── Mint / decode a simple fake JWT ───────────────────────
export const mintToken = (admin) => {
  const payload = btoa(
    JSON.stringify({ sub: admin.username, role: admin.role, ts: Date.now() })
  );
  return `header.${payload}.signature`;
};

export const decodeToken = (token) => {
  try {
    return JSON.parse(atob(token.split(".")[1]));
  } catch {
    return null;
  }
};

// ── Reset-code store (in-memory, expires in 10 min) ───────
const _codes = {}; // { username: { code, expires } }

export const generateResetCode = (username) => {
  const code = String(Math.floor(100000 + Math.random() * 900000)); // 6-digit
  _codes[username.toLowerCase()] = { code, expires: Date.now() + 10 * 60 * 1000 };
  return code;
};

export const verifyResetCode = (username, code) => {
  const entry = _codes[username.toLowerCase()];
  if (!entry) return false;
  if (Date.now() > entry.expires) return false;
  return entry.code === code.trim();
};

export const clearResetCode = (username) => {
  delete _codes[username.toLowerCase()];
};