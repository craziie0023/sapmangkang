/** B-09 ใบเสร็จรับเงิน/ใบกำกับภาษี (เอกสาร A4) — ดึงข้อมูลจริงจาก GET /api/documents/{no} */
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ApiError, getDocument, type DocumentPaper } from '../../api';
import { Icon } from '../../components/Icon';
import { bahtText, fmt } from '../../lib/format';

export default function TaxInvoice() {
  const nav = useNavigate();
  const { no = '' } = useParams();
  const [d, setD] = useState<DocumentPaper | null>(null);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);
  const [copy, setCopy] = useState<'orig' | 'copy'>('orig');
  const [voided, setVoided] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoading(true); setErr('');
    getDocument(no)
      .then((x) => { if (alive) setD(x); })
      .catch((e) => { if (alive) setErr(e instanceof ApiError ? e.message : 'โหลดข้อมูลไม่สำเร็จ'); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [no]);

  const orderId = d?.order?.id;
  const header = (
    <div className="ph">
      <div>
        <div className="crumb">
          <a onClick={() => nav('/orders')}>ออเดอร์</a>
          {orderId && <> / <a onClick={() => nav(`/orders/${orderId}`)}>{orderId}</a></>} / {no}
        </div>
        <h1><span className="code">B-09</span>ใบเสร็จรับเงิน/ใบกำกับภาษี</h1>
        <div className="sub">ตัวอย่างไฟล์ PDF ขนาด A4 · ใบเสนอราคา ใบแจ้งหนี้ และใบเสร็จรับเงินใช้ส่วนหัวและท้ายแบบเดียวกัน</div>
      </div>
      <div className="act">
        <button className="btn" onClick={() => nav(orderId ? `/orders/${orderId}` : '/orders')}><Icon n="chevL" s={16} />กลับไปออเดอร์</button>
      </div>
    </div>
  );

  if (loading) return <>{header}<div className="empty">กำลังโหลดข้อมูล…</div></>;
  if (err || !d) return <>{header}<div className="alert a-err"><Icon n="alert" /><div className="sp">{err || 'ไม่พบเอกสาร'}</div></div></>;

  const co = d.company, c = d.customer, t = d.totals;
  const blankRows = Math.max(0, 8 - d.lines.length);

  return (
    <>{header}
      <div className="docbar">
        <div className="seg" role="radiogroup">
          {([['orig', 'ต้นฉบับ'], ['copy', 'สำเนา']] as const).map(([v, l]) => (
            <button key={v} type="button" role="radio" aria-checked={copy === v} className={copy === v ? 'on' : ''} onClick={() => setCopy(v)}>{l}</button>
          ))}
        </div>
        <label className="chk"><input type="checkbox" checked={voided} onChange={(e) => setVoided(e.target.checked)} /> แสดงฉบับที่มีลายน้ำ "ยกเลิก"</label>
        <span className="sp" />
        <button className="btn pri" onClick={() => window.print()}><Icon n="printer" s={16} />พิมพ์</button>
      </div>

      <div className="docstage"><div className="paper">
        {voided && <div className="wm"><span>ยกเลิก</span></div>}

        <div className="row between" style={{ alignItems: 'flex-start' }}>
          <div className="row" style={{ alignItems: 'flex-start', gap: 14 }}>
            <div className="logo" style={{ width: 60, height: 60, fontSize: 20, borderRadius: 10 }}>ทม</div>
            <div style={{ fontSize: 13 }}>
              <b style={{ fontSize: 17 }}>{co?.name} ({co?.branch})</b><br />{co?.addr}<br />
              โทร {co?.tel}<br />เลขประจำตัวผู้เสียภาษีอากร {co?.tax}
            </div>
          </div>
          <div style={{ textAlign: 'right', flex: 'none', whiteSpace: 'nowrap' }}>
            <h1>{d.type}</h1>
            <div className="orig">{copy === 'copy' ? 'สำเนา' : 'ต้นฉบับ'}</div>
            <table style={{ marginLeft: 'auto', marginTop: 6, fontSize: 13 }}><tbody>
              <tr><td style={{ paddingRight: 10 }}>เลขที่</td><td><b>{d.no}</b></td></tr>
              <tr><td style={{ paddingRight: 10 }}>วันที่</td><td><b>{d.date}</b></td></tr>
            </tbody></table>
          </div>
        </div>

        <div className="box" style={{ marginTop: 16, display: 'grid', gridTemplateColumns: '1fr auto', gap: '4px 24px' }}>
          <div><b>ลูกค้า / ผู้ซื้อ</b><br />{c?.name}<br />{c?.addr}</div>
          <div style={{ fontSize: 13 }}>เลขประจำตัวผู้เสียภาษี<br /><b>{c?.tax}</b><br />{c?.branch}</div>
        </div>

        <table className="dt" style={{ marginTop: 14 }}>
          <thead><tr>
            <th style={{ width: 44 }}>ลำดับ</th><th>รายการ</th>
            <th style={{ width: 80 }}>จำนวน (แพ็ค)</th><th style={{ width: 90 }}>ราคาต่อแพ็ค</th>
            <th style={{ width: 70 }}>ส่วนลด</th><th style={{ width: 100 }}>จำนวนเงิน</th>
          </tr></thead>
          <tbody>
            {d.lines.map((l) => (
              <tr key={l.seq}>
                <td className="center">{l.seq}</td>
                <td>{l.p ? `${l.name} (${l.p})${l.per ? ` · 1 แพ็ค = ${l.per}` : ''}` : l.name}
                  {!l.p && l.per && <><br /><span style={{ fontSize: 12 }}>{l.per}</span></>}</td>
                <td className="num">{l.qty != null ? l.qty : ''}</td>
                <td className="num">{l.price != null ? fmt(l.price) : ''}</td>
                <td className="num">{l.qty != null ? '0.00' : ''}</td>
                <td className="num">{fmt(l.amount)}</td>
              </tr>
            ))}
            {Array.from({ length: blankRows }, (_, i) => <tr key={`b${i}`}><td style={{ height: 26 }} /><td /><td /><td /><td /><td /></tr>)}
          </tbody>
        </table>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', marginTop: -1 }}>
          <div className="box" style={{ borderRadius: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>( {bahtText(t.total)} )</div>
          <table className="dt"><tbody>
            <tr><td>รวมเงิน</td><td className="num">{fmt(t.sub)}</td></tr>
            <tr><td>ส่วนลด</td><td className="num">{fmt(t.discount)}</td></tr>
            <tr><td>มูลค่าก่อน VAT</td><td className="num">{fmt(t.before)}</td></tr>
            <tr><td>ภาษีมูลค่าเพิ่ม 7%</td><td className="num">{fmt(t.vat)}</td></tr>
            <tr><td><b>ยอดรวมทั้งสิ้น</b></td><td className="num"><b>{fmt(t.total)}</b></td></tr>
          </tbody></table>
        </div>

        <div style={{ marginTop: 14, fontSize: 13 }}>
          อ้างอิง: ออเดอร์ {d.order?.id}{d.ref ? ` · ${d.ref}` : ''}
          {d.paidNote && <><br />{d.paidNote}</>}
          {d.isTax && d.mail && <><br />ต้นฉบับทางไปรษณีย์: {d.mail}</>}
        </div>

        <div className="sign">
          <div><div className="ln" />ผู้รับเงิน / ผู้ออกเอกสาร<br />วันที่ {d.date}</div>
          <div><div className="ln" />ผู้มีอำนาจลงนาม<br />วันที่ ......../......../........</div>
        </div>

        <div style={{ position: 'absolute', bottom: 28, left: 52, right: 52, fontSize: 11, color: '#555', display: 'flex', justifyContent: 'space-between' }}>
          <span>เอกสารออกโดยระบบบริหารคลังและงานขาย · หน้า 1/1</span>
          <span>ฟอนต์ไฟล์จริง: TH Sarabun New (ฝังในไฟล์ PDF)</span>
        </div>
      </div></div>
    </>
  );
}
