/** D-03 รายงานความเคลื่อนไหวสต็อก (Stock movement) รายเดือน */
import { useState } from 'react';
import { Icon } from '../../components/Icon';
import { Badge, Card, Kpi, PageHeader } from '../../components/ui';
import { MOVE_MONTHS, STOCK_MOVES, STOCK_OPENING } from '../../data/reports';
import { exportXlsx } from '../../lib/excel';
import { fi } from '../../lib/format';
import { P, toast, useApp } from '../../store';

const TYPE_BADGE: Record<string, string> = {
  'รับเข้า': 'b-ok', 'จ่ายออก': 'b-info', 'ส่งคืน': 'b-warn', 'ปรับปรุง': 'b-gray', 'ชำรุด': 'b-err',
};

export default function StockMovement() {
  const s = useApp();
  const [mk, setMk] = useState(MOVE_MONTHS[0].key);
  const monthLabel = MOVE_MONTHS.find((m) => m.key === mk)!.label;
  const moves = STOCK_MOVES[mk] ?? [];
  const opening = STOCK_OPENING[mk] ?? {};

  // สรุปต่อสินค้า: ยกมา + รับเข้า − จ่ายออก ± ปรับ/ชำรุด = คงเหลือ
  const pids = [...new Set([...Object.keys(opening), ...moves.map((m) => m.pid)])];
  const perProduct = pids.map((pid) => {
    const open = opening[pid] ?? 0;
    const ms = moves.filter((m) => m.pid === pid);
    const inQty = ms.filter((m) => m.qty > 0).reduce((a, m) => a + m.qty, 0);
    const outQty = ms.filter((m) => m.qty < 0 && m.type === 'จ่ายออก').reduce((a, m) => a + -m.qty, 0);
    const other = ms.filter((m) => m.type === 'ชำรุด' || m.type === 'ปรับปรุง' || m.type === 'ส่งคืน').reduce((a, m) => a + m.qty, 0);
    return { pid, open, inQty, outQty, other, close: open + inQty - outQty + other };
  }).filter((r) => r.open !== 0 || r.inQty || r.outQty || r.other);

  const totIn = moves.filter((m) => m.qty > 0).reduce((a, m) => a + m.qty, 0);
  const totOut = moves.filter((m) => m.qty < 0 && m.type === 'จ่ายออก').reduce((a, m) => a + -m.qty, 0);
  const totDmg = moves.filter((m) => m.type === 'ชำรุด').reduce((a, m) => a + -m.qty, 0);
  const pName = (id: string) => s.db.products.find((p) => p.id === id)?.name ?? P(id)?.name ?? id;

  const onExport = () => {
    const meta = [`เดือน: ${monthLabel} · หน่วย: แพ็ค · + รับเข้า/ปรับเพิ่ม, − จ่ายออก/ชำรุด/ปรับลด`, 'โรงงานทรัพย์มั่งคั่ง'];
    const summary = {
      name: `สรุปต่อสินค้า`,
      title: `รายงานความเคลื่อนไหวสต็อก (สรุปต่อสินค้า) · ${monthLabel}`,
      meta,
      cols: [
        { key: 'id', label: 'รหัส', width: 10 }, { key: 'name', label: 'สินค้า', width: 34 },
        { key: 'open', label: 'ยกมา', width: 10 }, { key: 'in', label: 'รับเข้า', width: 10 },
        { key: 'out', label: 'จ่ายออก', width: 10 }, { key: 'other', label: 'ปรับ/ชำรุด', width: 12 },
        { key: 'close', label: 'คงเหลือ', width: 10 },
      ],
      rows: [
        ...perProduct.map((r) => ({ id: r.pid, name: pName(r.pid), open: r.open, in: r.inQty, out: r.outQty, other: r.other, close: r.close })),
        { id: '', name: 'รวม', open: '', in: totIn, out: totOut, other: -totDmg, close: '' } as Record<string, unknown>,
      ],
    };
    const ledger = {
      name: `รายการเคลื่อนไหว`,
      title: `รายงานความเคลื่อนไหวสต็อก (รายการทั้งหมด) · ${monthLabel}`,
      meta,
      cols: [
        { key: 'date', label: 'วันที่', width: 14 }, { key: 'doc', label: 'เลขที่เอกสาร', width: 18 },
        { key: 'id', label: 'รหัสสินค้า', width: 11 }, { key: 'name', label: 'สินค้า', width: 34 },
        { key: 'type', label: 'ประเภท', width: 12 }, { key: 'qty', label: 'จำนวน (แพ็ค)', width: 13 },
      ],
      rows: moves.map((m) => ({ date: m.date, doc: m.doc, id: m.pid, name: pName(m.pid), type: m.type, qty: m.qty })),
    };
    exportXlsx(`Stock_movement_${mk}.xlsx`, [summary, ledger]);
    toast(`ส่งออก Excel แล้ว: Stock_movement_${mk}.xlsx`);
  };

  return (
    <>
      <PageHeader code="D-03" title="รายงานความเคลื่อนไหวสต็อก" sub="สรุปการรับเข้า–จ่ายออก–ปรับปรุง ของสินค้าแต่ละเดือน (Stock movement) · หน่วย: แพ็ค"
        actions={<>
          <button className="btn" onClick={onExport}><Icon n="download" s={16} />ส่งออก Excel</button>
          <button className="btn" onClick={() => toast('เตรียมพิมพ์รายงานความเคลื่อนไหวสต็อก ' + monthLabel)}><Icon n="printer" s={16} />พิมพ์</button>
        </>} />

      <div className="card mb12"><div className="card-b row wrap">
        <div className="f" style={{ width: 240 }}><label>เดือน</label>
          <select className="in" value={mk} onChange={(e) => setMk(e.target.value)}>{MOVE_MONTHS.map((m) => <option key={m.key} value={m.key}>{m.label}</option>)}</select></div>
        <div className="hint" style={{ alignSelf: 'end', paddingBottom: 8 }}>รายการเคลื่อนไหวทั้งหมด {moves.length} รายการในเดือนนี้</div>
      </div></div>

      <div className="grid g4 mb12">
        <Kpi dark label="รับเข้ารวม" icon="inbox" value={<>{fi(totIn)} <small>แพ็ค</small></>} sub="ใบรับสินค้า (GR)" />
        <Kpi label="จ่ายออกรวม" icon="truck" value={<>{fi(totOut)} <small>แพ็ค</small></>} sub="ส่งสินค้า (DN)" />
        <Kpi label="ชำรุด/ตัดออก" icon="trash" value={<><span className="red">{fi(totDmg)}</span> <small>แพ็ค</small></>} sub="เคลมชำรุด" />
        <Kpi label="รายการเคลื่อนไหว" icon="history" value={<>{moves.length} <small>รายการ</small></>} sub={monthLabel} />
      </div>

      <Card title={<><Icon n="box" />สรุปต่อสินค้า · {monthLabel}</>} body={false} className="mb12">
        <div className="tbl-wrap"><table className="t">
          <thead><tr><th>รหัส</th><th>สินค้า</th><th className="num">ยกมา</th><th className="num">รับเข้า</th><th className="num">จ่ายออก</th><th className="num">ปรับ/ชำรุด</th><th className="num">คงเหลือ</th></tr></thead>
          <tbody>
            {perProduct.map((r) => (
              <tr key={r.pid}>
                <td className="b">{r.pid}</td><td>{pName(r.pid)}</td>
                <td className="num">{fi(r.open)}</td>
                <td className="num green">{r.inQty ? '+' + fi(r.inQty) : '–'}</td>
                <td className="num">{r.outQty ? '−' + fi(r.outQty) : '–'}</td>
                <td className={`num ${r.other < 0 ? 'red' : ''}`}>{r.other ? (r.other > 0 ? '+' : '−') + fi(Math.abs(r.other)) : '–'}</td>
                <td className="num b">{fi(r.close)}</td>
              </tr>
            ))}
            {perProduct.length === 0 && <tr><td colSpan={7}><div className="empty">ไม่มีความเคลื่อนไหวในเดือนนี้</div></td></tr>}
          </tbody>
          <tfoot><tr><td className="b" colSpan={3}>รวม</td><td className="num green">+{fi(totIn)}</td><td className="num">−{fi(totOut)}</td><td className="num red">−{fi(totDmg)}</td><td /></tr></tfoot>
        </table></div>
      </Card>

      <Card title={<><Icon n="history" />รายการเคลื่อนไหวทั้งหมด · {monthLabel}</>} body={false}>
        <div className="tbl-wrap"><table className="t">
          <thead><tr><th>วันที่</th><th>เลขที่เอกสาร</th><th>สินค้า</th><th>ประเภท</th><th className="num">จำนวน (แพ็ค)</th></tr></thead>
          <tbody>
            {moves.map((m, i) => (
              <tr key={i}>
                <td>{m.date}</td><td className="b">{m.doc}</td>
                <td>{pName(m.pid)} <span className="hint">({m.pid})</span></td>
                <td><Badge k={TYPE_BADGE[m.type] ?? 'b-gray'}>{m.type}</Badge></td>
                <td className={`num b ${m.qty < 0 ? 'red' : 'green'}`}>{m.qty > 0 ? '+' : '−'}{fi(Math.abs(m.qty))}</td>
              </tr>
            ))}
            {moves.length === 0 && <tr><td colSpan={5}><div className="empty">ไม่มีรายการเคลื่อนไหว</div></td></tr>}
          </tbody>
        </table></div>
        <div className="card-b hint">+ = รับเข้า/ปรับเพิ่ม · − = จ่ายออก/ชำรุด/ปรับลด · ข้อมูลสาธิต (เมื่อมีหลังบ้านจริงจะดึงจากตารางความเคลื่อนไหวสต็อก)</div>
      </Card>
    </>
  );
}
