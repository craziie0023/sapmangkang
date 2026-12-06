import type { ReactNode } from 'react';
import { nowT } from '../../lib/format';
import { useApp } from '../../store';

export const AuthBrand = () => (
  <div className="au-brand"><div className="logo" style={{ width: 44, height: 44 }}>ทม</div>
    <div><b>ระบบบริหารคลังและงานขาย – โรงงานทรัพย์มั่งคั่ง</b><small>Warehouse &amp; Sales Management</small></div></div>
);

/** หน้าก่อนเข้าสู่ระบบ แสดงได้ทั้งแบบ Notebook และมือถือ */
export function AuthLayout({ children, demo }: { children: ReactNode; demo: ReactNode }) {
  const s = useApp();
  if (s.device !== 'desktop')
    return (
      <div className="stage">
        <div className={`phone ${s.device === 'm360' ? 'w360' : ''}`}>
          <div className="m-status"><span>{nowT()}</span><span>4G · 82%</span></div>
          <div className="m-scroll white" style={{ padding: '20px 18px' }}>{children}</div>
        </div>
        {demo}
      </div>
    );
  return <div className="auth"><div className="auth-card">{children}</div>{demo}</div>;
}
