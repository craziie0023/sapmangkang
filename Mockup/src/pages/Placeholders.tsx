import { useNavigate } from 'react-router-dom';
import { ROLES } from '../data/seed';
import { SCREENS } from '../lib/screens';
import { Empty, PageHeader } from '../components/ui';

/** หน้าที่ยังไม่มี ⭐ (ทำในรอบถัดไป) */
export function Soon({ code }: { code: string }) {
  const nav = useNavigate();
  return (
    <>
      <PageHeader code={code} title={SCREENS[code].t} />
      <div className="card"><Empty icon="clock" title="หน้านี้อยู่ในรอบถัดไป">
        <p>หน้า {code} ไม่มี ⭐ จึงยังไม่ได้ทำในรอบแรก<br />ดูรายละเอียดหน้าจอได้ในเอกสารข้อกำหนด Mockup UI</p>
        <button className="btn pri" onClick={() => nav('/dashboard')}>กลับหน้าแรก</button>
      </Empty></div>
    </>
  );
}
/** A-08 ไม่มีสิทธิ์เข้าถึง */
export function Denied({ code }: { code: string }) {
  const nav = useNavigate();
  const sc = SCREENS[code];
  return (
    <div className="card" style={{ maxWidth: 560, margin: '40px auto' }}>
      <Empty icon="lock" title="คุณไม่มีสิทธิ์เข้าหน้านี้" tone="err">
        <p>หน้า {code} {sc.t} ใช้ได้เฉพาะ {sc.r.map((r) => ROLES[r].title).join(', ')}</p>
        <button className="btn pri" onClick={() => nav('/dashboard')}>กลับหน้าแรก</button>
      </Empty>
    </div>
  );
}
