/** B-02 รายการออเดอร์ */
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PageHeader, StatusBadge } from '../../components/ui';
import { fmt } from '../../lib/format';
import { useApp } from '../../store';
import type { OrderStatus } from '../../types';

type Tab = 'all' | OrderStatus;
const TABS: [Tab, string][] = [['all', 'ทั้งหมด'], ['quote', 'ใบเสนอราคา'], ['expired', 'หมดอายุ'], ['pending', 'รอชำระ'], ['ready', 'พร้อมส่ง'], ['partial', 'ส่งบางส่วน'], ['comp', 'รอส่งชดเชย'], ['closed', 'ปิดงาน'], ['cancel', 'ยกเลิก']];

export default function OrderList() {
  const s = useApp();
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const tab = (sp.get('tab') as Tab) || 'all';
  const [cust, setCust] = useState('');
  const [term, setTerm] = useState('');
  const [q, setQ] = useState('');
  const base = s.db.orders.filter((o) => (!cust || o.cust === cust) && (!term || o.term === term) && (!q || `${o.id} ${s.db.customers[o.cust].name}`.toLowerCase().includes(q.toLowerCase())));
  const list = base.filter((o) => tab === 'all' || o.st === tab);
  const count = (k: Tab) => (k === 'all' ? base.length : base.filter((o) => o.st === k).length);
  const dash = (o: { st: OrderStatus }) => o.st === 'quote' || o.st === 'expired' || o.st === 'cancel';

  return (
    <>
      <PageHeader code="B-02" title="รายการออเดอร์และเอกสาร" sub="ใบเสนอราคาและออเดอร์ทั้งหมด กดแถวเพื่อดูรายละเอียดและเอกสาร" />
      <div className="card">
        <div className="card-b" style={{ paddingBottom: 0 }}>
          <div className="tabs" role="tablist">
            {TABS.map(([k, l]) => (
              <button key={k} role="tab" aria-selected={tab === k} className={`tab ${tab === k ? 'on' : ''}`} onClick={() => setSp(k === 'all' ? {} : { tab: k })}>{l}<span className="cnt">{count(k)}</span></button>
            ))}
          </div>
          <div className="row wrap mb12">
            <div className="f" style={{ width: 150 }}><label>ตั้งแต่วันที่</label><input className="in" type="date" defaultValue="2026-10-01" /></div>
            <div className="f" style={{ width: 150 }}><label>ถึงวันที่</label><input className="in" type="date" defaultValue="2026-11-30" /></div>
            <div className="f" style={{ width: 260 }}><label>ลูกค้า</label>
              <select className="in" value={cust} onChange={(e) => setCust(e.target.value)}><option value="">ทุกลูกค้า</option>
                {Object.values(s.db.customers).map((c) => <option key={c.id} value={c.id}>{c.id} {c.name}</option>)}</select></div>
            <div className="f" style={{ width: 150 }}><label>เงื่อนไขชำระ</label>
              <select className="in" value={term} onChange={(e) => setTerm(e.target.value)}><option value="">ทั้งหมด</option><option>100%</option><option>50/50</option></select></div>
            <div className="f sp"><label>ค้นหา</label><input className="in" placeholder="เลขที่หรือชื่อลูกค้า" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          </div>
        </div>
        <div className="tbl-wrap">
          <table className="t">
            <thead><tr><th>เลขที่</th><th>วันที่</th><th>ลูกค้า</th><th className="num">ยอดรวม (บาท)</th><th>เงื่อนไขชำระ</th><th className="num">ชำระแล้ว / คงเหลือ</th><th className="num">ส่งแล้ว</th><th>สถานะ</th></tr></thead>
            <tbody>
              {list.map((o) => (
                <tr key={o.id} className="click" onClick={() => nav(`/orders/${o.id}`)}>
                  <td className="b">{o.id}</td>
                  <td>{o.date}{o.exp && <div className="hint">หมดอายุ {o.exp}</div>}</td>
                  <td>{s.db.customers[o.cust].name}</td>
                  <td className="num">{fmt(o.total)}</td>
                  <td>{o.term === '50/50' ? '50/50 (เคสที่ 2)' : '100% (เคสที่ 1)'}</td>
                  <td className="num">{dash(o) ? <span className="muted">–</span> : <>{fmt(o.paid)} / <span className={o.total - o.paid > 0 ? '' : 'muted'}>{fmt(o.total - o.paid)}</span></>}</td>
                  <td className="num">{dash(o) ? <span className="muted">–</span> : `${o.sent}/${o.qty} แพ็ค`}</td>
                  <td><StatusBadge st={o.st} /></td>
                </tr>
              ))}
              {list.length === 0 && <tr><td colSpan={8}><div className="empty">ไม่มีรายการในแท็บนี้</div></td></tr>}
            </tbody>
          </table>
        </div>
        <div className="card-b hint">แสดง {list.length} รายการ</div>
      </div>
    </>
  );
}
