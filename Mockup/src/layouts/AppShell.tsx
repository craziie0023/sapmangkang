/** A-04 โครงหน้าหลัก: เมนูด้านข้างตามตำแหน่ง + แถบด้านบน + แผงแจ้งเตือน (A-06) */
import { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { ROLES } from '../data/seed';
import { allowed, codeFromPath, MENU, PARENT, SCREENS, IMPLEMENTED } from '../lib/screens';
import { commit, state, toast, useApp } from '../store';
import { Denied, Soon } from '../pages/Placeholders';

export function useNotifs() {
  const s = useApp();
  return s.db.notifs.filter((n) => n.r.includes(s.role)).map((n) => ({ ...n, read: n.read || !!s.readN[n.id] }));
}

function NotifPanel() {
  const nav = useNavigate();
  const ns = useNotifs();
  const close = () => { state.notifOpen = false; commit(); };
  return (
    <div className="np" role="dialog" aria-label="แจ้งเตือน">
      <div className="card-h"><span className="code">A-06</span><h3>แจ้งเตือน</h3>
        <div className="r">
          <button className="btn sm ghost" onClick={() => { ns.forEach((n) => (state.readN[n.id] = true)); commit(); }}>อ่านทั้งหมดแล้ว</button>
          <button className="icon-btn" aria-label="ปิด" onClick={close}><Icon n="x" /></button>
        </div>
      </div>
      <div style={{ overflow: 'auto' }}>
        {ns.length === 0 && <div className="empty">ไม่มีแจ้งเตือน</div>}
        {ns.map((n) => (
          <div key={n.id} className={`np-i ${n.read ? '' : 'unread'}`} onClick={() => { state.readN[n.id] = true; state.notifOpen = false; commit(); nav(n.to); }}>
            <div className="ic"><Icon n={n.ic} /></div>
            <div className="sp"><div className="tt">{n.t}</div><div className="hint">{n.s}</div></div>
            {!n.read && <span className="ud" />}
          </div>
        ))}
      </div>
    </div>
  );
}

export function AppShell() {
  const s = useApp();
  const loc = useLocation();
  const nav = useNavigate();
  const [userMenu, setUserMenu] = useState(false);
  const code = codeFromPath(loc.pathname);
  const active = PARENT[code] ?? code;
  const r = ROLES[s.role];
  const unread = useNotifs().filter((n) => !n.read).length;
  const menu = s.role === 'driver' ? [] : MENU[s.role];

  let page = <Outlet />;
  if (!allowed(code, s.role)) page = <Denied code={code} />;
  else if (!IMPLEMENTED.has(code)) page = <Soon code={code} />;

  return (
    <div className="shell">
      <aside className="side">
        <div className="brand"><div className="logo">ทม</div><div><b>ระบบบริหารคลังและงานขาย</b><small>โรงงานทรัพย์มั่งคั่ง</small></div></div>
        <nav className="nav" aria-label="เมนูหลัก">
          {menu.map((it, i) => 'sec' in it
            ? (it.sec ? <div key={i} className="sec">{it.sec}</div> : <div key={i} className="div" />)
            : (
              <a key={it.code} className={active === it.code ? 'on' : ''} title={`${it.code} ${SCREENS[it.code].t}`}
                onClick={() => { state.notifOpen = false; commit(); nav(SCREENS[it.code].path!); }}>
                <Icon n={it.icon} /><span>{it.label}</span>
                {it.badge ? <span className="nb">{it.badge}</span> : !IMPLEMENTED.has(it.code) && <span className="soon" title="รอบถัดไป" />}
              </a>
            ))}
        </nav>
        <div className="side-foot">
          <div className="sf-ic"><Icon n="book" s={24} /></div>
          <b>คู่มือการใช้งาน</b>
          ขั้นตอนการใช้งานทุกตำแหน่ง (ข้อ 9.2)
          <button className="btn sm block" onClick={() => toast('เปิดคู่มือการใช้งาน (ข้อ 9.2)')}>เปิดคู่มือ <Icon n="chevR" s={14} /></button>
          <div className="mt8" style={{ fontSize: 11 }}>เวอร์ชัน 0.2.0 · React Mockup</div>
        </div>
      </aside>
      <div className="main">
        <header className="top">
          <div style={{ paddingLeft: 12, fontSize: 15, fontWeight: 600, color: 'var(--on-ink)' }}>สวัสดี, {r.name}</div>
          <span className="sp" />
          <div className="chip-dark" title="วันที่ของระบบ"><Icon n="clock" s={16} />อา. 22 พ.ย. 2569</div>
          <button className="icon-btn" aria-label="แจ้งเตือน" onClick={() => { state.notifOpen = !state.notifOpen; commit(); }}>
            <Icon n="bell" s={20} />{unread > 0 && <span className="dot">{unread}</span>}
          </button>
          <div className="um">
            <button className="user" onClick={() => setUserMenu(!userMenu)}>
              <span className="avatar">{r.av}</span><span><b>{r.name}</b><small>{r.title}</small></span><Icon n="chevD" s={16} />
            </button>
            {userMenu && (
              <div className="menu-pop">
                <a onClick={() => { setUserMenu(false); state.device = 'desktop'; commit(); nav('/login'); }}><Icon n="logout" s={16} />ออกจากระบบ</a>
              </div>
            )}
          </div>
        </header>
        <main className="content" id="content">{page}</main>
      </div>
      {s.notifOpen && <NotifPanel />}
    </div>
  );
}
