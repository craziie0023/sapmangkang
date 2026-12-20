/** D-00 ศูนย์รวมรายงาน — 6 หมวดรายงาน (กรองตามสิทธิ์) · ทุกหมวดส่งออก Excel (.csv) ได้ */
import { useNavigate } from 'react-router-dom';
import { hasRole, type AuthUser } from '../../api';
import { Icon } from '../../components/Icon';

interface Cat { to: string; code: string; title: string; desc: string; icon: string; roles: AuthUser['role'][] }

const CATS: Cat[] = [
  { to: '/reports/sales', code: 'D-01', title: 'รายงานการขาย', desc: 'ยอดขาย/ออเดอร์รายเดือน รายปี พร้อมเทียบปีก่อน', icon: 'chart', roles: ['owner', 'sales'] },
  { to: '/reports/compare', code: 'D-01b', title: 'เปรียบเทียบยอดขาย 3 ปี', desc: 'ยอดขายและการเติบโต (YoY) ย้อนหลัง 3 ปี', icon: 'chart', roles: ['owner'] },
  { to: '/reports/stock', code: 'D-02', title: 'รายงานสินค้าในสต็อก', desc: 'ภาพรวมคงคลัง คงเหลือ/จอง/พร้อมขาย/ชำรุด', icon: 'clip', roles: ['owner', 'sales', 'wh'] },
  { to: '/reports/movement', code: 'D-03', title: 'ความเคลื่อนไหวสต็อก', desc: 'รับเข้า–จ่ายออก–ปรับปรุง รายเดือน', icon: 'shuffle', roles: ['owner', 'wh'] },
  { to: '/reports/low', code: 'D-04', title: 'สินค้าใกล้หมด', desc: 'สินค้าต่ำกว่าจุดสั่งซื้อที่ควรเติมสต็อก', icon: 'alert', roles: ['owner', 'sales', 'wh'] },
  { to: '/reports/pending', code: 'D-05', title: 'เอกสารค้างชำระ', desc: 'ใบแจ้งหนี้ที่ยังรอรับเงินจากลูกค้า', icon: 'cash', roles: ['owner', 'sales'] },
];

export default function ReportsHub({ user }: { user: AuthUser }) {
  const nav = useNavigate();
  const cats = CATS.filter((c) => c.roles.some((r) => hasRole(user, r)));

  return (
    <>
      <div className="ph">
        <div><h1><span className="code">D-00</span>รายงาน</h1>
          <div className="sub">เลือกหมวดรายงานที่ต้องการ · ทุกหมวดดูข้อมูลและกด “Export Excel (.csv)” ได้</div></div>
      </div>
      <div className="grid g3">
        {cats.map((c) => (
          <button key={c.to} type="button" className="card rc" onClick={() => nav(c.to)}
            style={{ textAlign: 'left', cursor: 'pointer', border: '1px solid var(--border)' }}>
            <div className="card-b">
              <div className="row" style={{ alignItems: 'center', gap: 10, marginBottom: 6 }}>
                <span className="k-ic"><Icon n={c.icon} s={20} /></span>
                <span className="code">{c.code}</span>
              </div>
              <h3 style={{ margin: '4px 0' }}>{c.title}</h3>
              <div className="hint">{c.desc}</div>
              <div className="mt8" style={{ color: 'var(--primary)', fontSize: 13 }}>เปิดรายงาน <Icon n="chevR" s={14} /></div>
            </div>
          </button>
        ))}
      </div>
    </>
  );
}
