/** โครงหน้าหลัก: เมนูด้านข้างตามตำแหน่ง + แถบบน + ปุ่มออกจากระบบ (ธีมเดียวกับ Mockup) */
import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import type { AuthUser } from '../api';
import { menuFor, rolesLabel } from '../lib/menu';
import { Icon } from './Icon';

export default function AppShell({ user, onLogout }: { user: AuthUser; onLogout: () => void }) {
  const nav = useNavigate();
  const [userMenu, setUserMenu] = useState(false);
  const menu = menuFor(user);
  const initials = user.name.trim().charAt(0) || user.u.charAt(0).toUpperCase();

  const go = (it: (typeof menu)[number]) => {
    if (it.soon) nav('/soon');
    else nav(it.to);
  };

  return (
    <div className="shell">
      <aside className="side">
        <div className="brand">
          <div className="logo">ทม</div>
          <div><b>ระบบบริหารคลังและงานขาย</b><small>โรงงานทรัพย์มั่งคั่ง</small></div>
        </div>
        <nav className="nav" aria-label="เมนูหลัก">
          {menu.map((it) => (
            <NavLink key={it.label} to={it.soon ? '/soon' : it.to}
              className={({ isActive }) => (isActive && !it.soon ? 'on' : '')}
              onClick={(e) => { if (it.soon) { e.preventDefault(); go(it); } }}>
              <Icon n={it.icon} /><span>{it.label}</span>
              {it.soon && <span className="soon" title="กำลังพัฒนา" />}
            </NavLink>
          ))}
        </nav>
        <div className="side-foot">
          <b>ระบบจริง (เชื่อม Backend)</b>
          หน้านี้ดึงข้อมูลจากฐานข้อมูล PostgreSQL ผ่าน FastAPI
          <div className="mt8" style={{ fontSize: 11 }}>เวอร์ชัน 0.1.0 · Frontend</div>
        </div>
      </aside>

      <div className="main">
        <header className="top">
          <div style={{ paddingLeft: 12, fontSize: 15, fontWeight: 600, color: 'var(--on-ink)' }}>
            สวัสดี, {user.name}
          </div>
          <span className="sp" />
          <div className="chip-dark"><Icon n="user" s={16} />{rolesLabel(user)}</div>
          <div className="um">
            <button className="user" onClick={() => setUserMenu(!userMenu)}>
              <span className="avatar">{initials}</span>
              <span><b>{user.name}</b><small>{user.title}</small></span>
              <Icon n="chevD" s={16} />
            </button>
            {userMenu && (
              <div className="menu-pop">
                <a onClick={() => { setUserMenu(false); onLogout(); }}><Icon n="logout" s={16} />ออกจากระบบ</a>
              </div>
            )}
          </div>
        </header>
        <main className="content" id="content"><Outlet /></main>
      </div>
    </div>
  );
}
