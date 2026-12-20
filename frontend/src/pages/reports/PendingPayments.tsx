/** D-05 รายงานเอกสารค้างชำระ — ใช้ GET /api/biz (เอกสารที่สถานะรอรับเงิน) */
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiError, listDeals, type BizDeal, type DealStatus } from '../../api';
import { Icon } from '../../components/Icon';
import { downloadCsv } from '../../lib/csv';
import { fmt } from '../../lib/format';

const PENDING: DealStatus[] = ['inv_await_pay', 'shipped_await_pay'];
const BADGE: Record<string, string> = { inv_await_pay: 's-pending', shipped_await_pay: 's-partial' };

export default function PendingPayments() {
  const nav = useNavigate();
  const [deals, setDeals] = useState<BizDeal[]>([]);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true; setLoading(true); setErr('');
    listDeals()
      .then((x) => { if (alive) setDeals(x); })
      .catch((e) => { if (alive) setErr(e instanceof ApiError ? e.message : 'โหลดข้อมูลไม่สำเร็จ'); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  const pending = useMemo(() => deals.filter((d) => PENDING.includes(d.status)), [deals]);
  const total = pending.reduce((a, d) => a + d.grand_total, 0);

  const head = (
    <div className="ph">
      <div><h1><span className="code">D-05</span>รายงานเอกสารค้างชำระ</h1>
        <div className="sub">ใบแจ้งหนี้ที่ยังรอรับเงิน (รวมเครดิตที่ส่งของแล้ว) · หน่วย: บาท</div></div>
      <div className="act"><button className="btn" disabled={!pending.length} onClick={() => onExport(pending)}><Icon n="download" s={16} />Export Excel (.csv)</button></div>
    </div>
  );
  if (loading) return <>{head}<div className="empty">กำลังโหลดข้อมูล…</div></>;
  if (err) return <>{head}<div className="alert a-err"><Icon n="alert" /><div className="sp">{err}</div></div></>;

  return (
    <>{head}
      <div className="grid g2 mb12">
        <div className="kpi dark"><div className="k-ic"><Icon n="doc" s={20} /></div>
          <div className="k-l">เอกสารค้างชำระ</div><div className="k-v">{pending.length} <small>รายการ</small></div>
          <div className="k-s">รอรับเงินจากลูกค้า</div></div>
        <div className="kpi"><div className="k-ic"><Icon n="cash" s={20} /></div>
          <div className="k-l">ยอดค้างชำระรวม</div><div className="k-v">{fmt(total)} <small>บาท</small></div>
          <div className="k-s">มูลค่ารวมทั้งสิ้น</div></div>
      </div>

      <div className="card">
        <div className="card-h"><h3><Icon n="clip" />รายการค้างชำระ</h3></div>
        <div className="tbl-wrap"><table className="t">
          <thead><tr><th>เลขที่</th><th>วันที่</th><th>ลูกค้า</th><th>เงื่อนไข</th><th className="num">ยอดรวม (บาท)</th><th>สถานะ</th></tr></thead>
          <tbody>
            {pending.map((d) => (
              <tr key={d.no} className="click" onClick={() => nav(`/biz/${d.no}`)}>
                <td className="b">{d.no}</td>
                <td>{d.date}</td>
                <td>{d.custName}</td>
                <td>{d.trade_term === 'pay_first' ? 'รับเงินก่อนส่ง' : d.trade_term === 'ship_first' ? 'ส่งก่อนรับเงิน' : <span className="muted">–</span>}</td>
                <td className="num">{fmt(d.grand_total)}</td>
                <td><span className={`badge ${BADGE[d.status] ?? 's-pending'}`}>{d.statusLabel}</span></td>
              </tr>
            ))}
            {pending.length === 0 && <tr><td colSpan={6}><div className="empty">ไม่มีเอกสารค้างชำระ 🎉</div></td></tr>}
          </tbody>
          <tfoot><tr><td className="b" colSpan={4}>รวม {pending.length} รายการ</td><td className="num b">{fmt(total)}</td><td /></tr></tfoot>
        </table></div>
      </div>
    </>
  );
}

function onExport(pending: BizDeal[]) {
  const headers = ['เลขที่', 'วันที่', 'ลูกค้า', 'เงื่อนไข', 'ยอดรวม (บาท)', 'สถานะ'];
  const term = (t: string) => (t === 'pay_first' ? 'รับเงินก่อนส่ง' : t === 'ship_first' ? 'ส่งก่อนรับเงิน' : '-');
  const rows: (string | number)[][] = pending.map((d) => [d.no, d.date, d.custName, term(d.trade_term ?? ''), d.grand_total, d.statusLabel]);
  rows.push(['', '', '', 'รวมทั้งสิ้น', pending.reduce((a, d) => a + d.grand_total, 0), '']);
  downloadCsv('รายงานเอกสารค้างชำระ', headers, rows);
}
