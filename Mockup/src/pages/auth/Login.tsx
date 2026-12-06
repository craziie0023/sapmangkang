/** A-01 เข้าสู่ระบบ (ตัดขั้นตอน 2FA ออกแล้ว) */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert } from '../../components/ui';
import { ACCOUNTS, ROLES } from '../../data/seed';
import { openModal, setRole, toast } from '../../store';
import type { Role } from '../../types';
import { AuthBrand, AuthLayout } from './AuthLayout';

const DEMO_PASSWORD = 'demo1234';
const DEMO_ACCOUNTS = ACCOUNTS.filter((a) => a.role !== 'driver');

export default function Login() {
  const nav = useNavigate();
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [show, setShow] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [err, setErr] = useState('');
  const locked = attempts >= 5;

  const enter = (role: Role) => {
    setRole(role);
    toast('เข้าสู่ระบบในชื่อ ' + ROLES[role].name);
    nav('/dashboard');
  };
  const login = () => {
    if (!user || !pass) return setErr('กรุณากรอกชื่อผู้ใช้และรหัสผ่าน');
    const acc = DEMO_ACCOUNTS.find((a) => a.u === user.trim() || a.email === user.trim());
    if (!acc || pass !== DEMO_PASSWORD) {
      const n = attempts + 1;
      setAttempts(n);
      return setErr(n >= 5 ? '' : `ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง (เหลืออีก ${5 - n} ครั้ง)`);
    }
    setAttempts(0); setErr('');
    enter(acc.role);
  };

  const demo = (
    <div className="demo">
      <h4>ตัวช่วย Mockup (ไม่อยู่ในระบบจริง)</h4>
      <div className="hint" style={{ color: '#92400E' }}>กดเพื่อกรอกบัญชีทดลอง · รหัสผ่าน <b>{DEMO_PASSWORD}</b><br />ใส่รหัสผิดเพื่อดูข้อความแจ้งเตือน</div>
      <div className="stack mt8">
        {DEMO_ACCOUNTS.map((a) => (
          <button key={a.u} className="btn sm block" onClick={() => { setUser(a.u); setPass(DEMO_PASSWORD); setErr(''); setAttempts(0); }}>
            {ROLES[a.role].title} · {a.u}
          </button>
        ))}
      </div>
      <div className="row wrap mt8">
        <button className="btn sm" onClick={() => { setAttempts(3); setErr('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง (เหลืออีก 2 ครั้ง)'); }}>สถานะ: รหัสผิด</button>
        <button className="btn sm" onClick={() => setAttempts(5)}>สถานะ: ถูกล็อก</button>
        <button className="btn sm" onClick={() => { setAttempts(0); setErr(''); }}>ล้าง</button>
      </div>
    </div>
  );

  return (
    <AuthLayout demo={demo}>
      <AuthBrand />
      <h2 className="au-t">เข้าสู่ระบบ</h2>
      <p className="hint" style={{ margin: '0 0 16px' }}>สำหรับพนักงานโรงงานทรัพย์มั่งคั่ง</p>
      {locked && <div className="mb12"><Alert k="err" icon="lock">บัญชีถูกล็อกชั่วคราว 15 นาที เนื่องจากใส่รหัสผ่านผิด 5 ครั้ง</Alert></div>}
      {!locked && err && <div className="mb12"><Alert k="err">{err}</Alert></div>}
      <form className="fg" onSubmit={(e) => { e.preventDefault(); login(); }}>
        <div className="f"><label htmlFor="lg-u">ชื่อผู้ใช้หรืออีเมล</label>
          <input id="lg-u" className="in" value={user} onChange={(e) => setUser(e.target.value)} autoComplete="username" placeholder="เช่น somying" disabled={locked} /></div>
        <div className="f"><label htmlFor="lg-p">รหัสผ่าน</label>
          <div className="pw"><input id="lg-p" className="in" type={show ? 'text' : 'password'} value={pass} onChange={(e) => setPass(e.target.value)} autoComplete="current-password" disabled={locked} />
            <button type="button" onClick={() => setShow(!show)}>{show ? 'ซ่อน' : 'แสดง'}</button></div></div>
        <button className="btn pri block lg" type="submit" disabled={locked}>เข้าสู่ระบบ</button>
      </form>
      <p className="center hint mt16"><a onClick={() => openModal({ type: 'pdpa' })}>ประกาศความเป็นส่วนตัว (PDPA)</a></p>
    </AuthLayout>
  );
}
