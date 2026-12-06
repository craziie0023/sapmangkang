import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { codeFromPath, SCREENS } from './lib/screens';
import { state } from './store';
import './styles.css';

// เปิดลิงก์ตรงไปหน้าใดหน้าหนึ่ง → เลือกตำแหน่งที่เข้าหน้านั้นได้ให้อัตโนมัติ
const path = window.location.hash.replace(/^#/, '').split('?')[0];
if (path && path !== '/login') {
  const sc = SCREENS[codeFromPath(path)];
  if (sc && !sc.auth && !sc.r.includes(state.role)) state.role = sc.r[0];
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
