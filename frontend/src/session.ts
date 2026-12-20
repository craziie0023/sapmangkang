/** จัดเก็บ session ผู้ใช้ไว้ใน localStorage (refresh แล้วไม่หลุด) */
import type { AuthUser } from './api';

const KEY = 'smk.auth';

export function loadSession(): AuthUser | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

export function saveSession(user: AuthUser): void {
  localStorage.setItem(KEY, JSON.stringify(user));
}

export function clearSession(): void {
  localStorage.removeItem(KEY);
}
