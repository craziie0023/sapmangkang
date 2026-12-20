/** หน้าเข้าสู่ระบบ — รูปแบบคัดลอกจาก Mockup (A-01) ต่อกับ API จริงที่หลังบ้าน */
import { useState } from 'react';
import { ApiError, login, type AuthUser } from './api';

export default function Login({ onSuccess }: { onSuccess: (user: AuthUser) => void }) {
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!user || !pass) { setErr('กรุณากรอกชื่อผู้ใช้และรหัสผ่าน'); return; }
    setLoading(true); setErr('');
    try {
      const u = await login(user.trim(), pass);
      onSuccess(u);
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'เกิดข้อผิดพลาดที่ไม่คาดคิด');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth">
      <div className="auth-card">
        <div className="au-brand">
          <div className="logo">ทม</div>
          <div>
            <b>ระบบบริหารคลังและงานขาย – โรงงานทรัพย์มั่งคั่ง</b>
            <small>Warehouse &amp; Sales Management</small>
          </div>
        </div>
        <h2 className="au-t">เข้าสู่ระบบ</h2>
        <p className="hint" style={{ margin: '0 0 16px' }}>สำหรับพนักงานโรงงานทรัพย์มั่งคั่ง</p>

        {err && <div className="mb12"><div className="alert a-err">{err}</div></div>}

        <form className="fg" onSubmit={(e) => { e.preventDefault(); submit(); }}>
          <div className="f">
            <label htmlFor="lg-u">ชื่อผู้ใช้หรืออีเมล</label>
            <input id="lg-u" className="in" value={user} onChange={(e) => setUser(e.target.value)}
              autoComplete="username" placeholder="เช่น somying" disabled={loading} />
          </div>
          <div className="f">
            <label htmlFor="lg-p">รหัสผ่าน</label>
            <div className="pw">
              <input id="lg-p" className="in" type={show ? 'text' : 'password'} value={pass}
                onChange={(e) => setPass(e.target.value)} autoComplete="current-password" disabled={loading} />
              <button type="button" onClick={() => setShow(!show)}>{show ? 'ซ่อน' : 'แสดง'}</button>
            </div>
          </div>
          <button className="btn pri block lg" type="submit" disabled={loading}>
            {loading ? 'กำลังเข้าสู่ระบบ…' : 'เข้าสู่ระบบ'}
          </button>
        </form>
      </div>
    </div>
  );
}
