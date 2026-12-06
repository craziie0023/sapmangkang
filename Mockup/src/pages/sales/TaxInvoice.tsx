/** B-09 ใบเสร็จรับเงิน/ใบกำกับภาษี (เอกสาร A4) — หลังบ้านจริงจะสร้าง PDF ด้วยฟอนต์ TH Sarabun New */
import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../../components/Icon';
import { PageHeader, Seg } from '../../components/ui';
import { COMPANY } from '../../data/seed';
import { bahtText, fmt } from '../../lib/format';
import { useApp } from '../../store';

export function PaperHead({ title, no, date, extra }: { title: string; no: string; date: string; extra?: ReactNode }) {
  return (
    <div className="row between" style={{ alignItems: 'flex-start' }}>
      <div className="row" style={{ alignItems: 'flex-start', gap: 14 }}>
        <div className="logo" style={{ width: 60, height: 60, fontSize: 20, borderRadius: 10 }}>ทม</div>
        <div style={{ fontSize: 13 }}><b style={{ fontSize: 17 }}>{COMPANY.name} ({COMPANY.branch})</b><br />{COMPANY.addr}<br />โทร {COMPANY.tel}<br />เลขประจำตัวผู้เสียภาษีอากร {COMPANY.tax}</div>
      </div>
      <div style={{ textAlign: 'right', flex: 'none', whiteSpace: 'nowrap' }}>
        <h1>{title}</h1>{extra}
        <table style={{ marginLeft: 'auto', marginTop: 6, fontSize: 13 }}><tbody>
          <tr><td style={{ paddingRight: 10 }}>เลขที่</td><td><b>{no}</b></td></tr>
          <tr><td style={{ paddingRight: 10 }}>วันที่</td><td><b>{date}</b></td></tr>
        </tbody></table>
      </div>
    </div>
  );
}

export default function TaxInvoice() {
  const s = useApp();
  const nav = useNavigate();
  const [copy, setCopy] = useState<'orig' | 'copy'>('orig');
  const [voided, setVoided] = useState(false);
  const c = s.db.customers['C-001'];
  return (
    <>
      <PageHeader code="B-09" title="ใบเสร็จรับเงิน/ใบกำกับภาษี" sub="ตัวอย่างไฟล์ PDF ขนาด A4 · ใบเสนอราคา ใบแจ้งหนี้ และใบเสร็จรับเงินใช้ส่วนหัวและท้ายแบบเดียวกัน"
        crumb={<><a onClick={() => nav('/orders')}>ออเดอร์</a> / <a onClick={() => nav('/orders/SO-256911-0001')}>SO-256911-0001</a> / TX-256911-0001</>}
        actions={<button className="btn" onClick={() => nav('/orders/SO-256911-0001')}><Icon n="chevL" s={16} />กลับไปออเดอร์</button>} />
      <div className="docbar">
        <Seg value={copy} onChange={setCopy} options={[['orig', 'ต้นฉบับ'], ['copy', 'สำเนา']]} />
        <label className="chk"><input type="checkbox" checked={voided} onChange={(e) => setVoided(e.target.checked)} /> แสดงฉบับที่มีลายน้ำ "ยกเลิก"</label>
        <span className="sp" />
        <button className="btn pri" onClick={() => window.print()}><Icon n="printer" s={16} />พิมพ์</button>
      </div>
      <div className="docstage"><div className="paper">
        {voided && <div className="wm"><span>ยกเลิก</span></div>}
        <PaperHead title="ใบเสร็จรับเงิน/ใบกำกับภาษี" no="TX-256911-0001" date="04/11/2569" extra={<div className="orig">{copy === 'copy' ? 'สำเนา' : 'ต้นฉบับ'}</div>} />
        <div className="box" style={{ marginTop: 16, display: 'grid', gridTemplateColumns: '1fr auto', gap: '4px 24px' }}>
          <div><b>ลูกค้า / ผู้ซื้อ</b><br />{c.name}<br />{c.addr}</div>
          <div style={{ fontSize: 13 }}>เลขประจำตัวผู้เสียภาษี<br /><b>{c.tax}</b><br />{c.branch}</div>
        </div>
        <table className="dt" style={{ marginTop: 14 }}>
          <thead><tr><th style={{ width: 44 }}>ลำดับ</th><th>รายการ</th><th style={{ width: 80 }}>จำนวน (แพ็ค)</th><th style={{ width: 90 }}>ราคาต่อแพ็ค</th><th style={{ width: 70 }}>ส่วนลด</th><th style={{ width: 100 }}>จำนวนเงิน</th></tr></thead>
          <tbody>
            <tr><td className="center">1</td><td>ปากกาลูกลื่นสีน้ำเงิน (P-001) · 1 แพ็ค = 12 ด้าม<br /><span style={{ fontSize: 12 }}>รับชำระงวดที่ 1 (50%) ตามใบแจ้งหนี้ IV-256911-0001</span></td><td className="num">5</td><td className="num">100.00</td><td className="num">0.00</td><td className="num">500.00</td></tr>
            {Array.from({ length: 7 }, (_, i) => <tr key={i}><td style={{ height: 26 }} /><td /><td /><td /><td /><td /></tr>)}
          </tbody>
        </table>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', marginTop: -1 }}>
          <div className="box" style={{ borderRadius: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>( {bahtText(535)} )</div>
          <table className="dt"><tbody>
            {[['รวมเงิน', 500], ['ส่วนลด', 0], ['มูลค่าก่อน VAT', 500], ['ภาษีมูลค่าเพิ่ม 7%', 35]].map(([l, v]) => <tr key={l}><td>{l}</td><td className="num">{fmt(+v)}</td></tr>)}
            <tr><td><b>ยอดรวมทั้งสิ้น</b></td><td className="num"><b>535.00</b></td></tr>
          </tbody></table>
        </div>
        <div style={{ marginTop: 14, fontSize: 13 }}>อ้างอิง: ใบแจ้งหนี้ IV-256911-0001 · ออเดอร์ SO-256911-0001<br />
          ชำระโดย: ☐ เงินสด &nbsp; ☑ โอนเงิน ธ.กสิกรไทย xxx-x-x1234-x วันที่ 04/11/2569 &nbsp; ☐ เช็ค ธนาคาร ......... เลขที่ ......... ลงวันที่ .........</div>
        <div className="sign">
          <div><div className="ln" />ผู้รับเงิน (สมหญิง ใจดี)<br />วันที่ 04/11/2569</div>
          <div><div className="ln" />ผู้มีอำนาจลงนาม<br />วันที่ ......../......../........</div>
        </div>
        <div style={{ position: 'absolute', bottom: 28, left: 52, right: 52, fontSize: 11, color: '#555', display: 'flex', justifyContent: 'space-between' }}>
          <span>เอกสารออกโดยระบบบริหารคลังและงานขาย · หน้า 1/1</span><span>ฟอนต์ไฟล์จริง: TH Sarabun New (ฝังในไฟล์ PDF)</span>
        </div>
      </div></div>
    </>
  );
}
