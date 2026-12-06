/** B-05 รายละเอียดออเดอร์ (หน้าสำคัญที่สุด) */
import { Fragment, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getDetail } from '../../api/mockApi';
import { Icon } from '../../components/Icon';
import { Alert, Badge, Card, PageHeader, PayBadge, StatusBadge } from '../../components/ui';
import { fmt } from '../../lib/format';
import { O, openModal, P, toast, useApp } from '../../store';
import { newPaymentDraft } from '../../modals/PaymentModals';

const STEPS = ['ใบเสนอราคา', 'รอชำระ', 'พร้อมส่ง', 'ส่งบางส่วน', 'ปิดงาน'];
const STEP_IDX = { quote: 0, expired: 0, pending: 1, ready: 2, partial: 3, comp: 3, closed: 4, cancel: -1 } as const;

export default function OrderDetail() {
  const s = useApp();
  const nav = useNavigate();
  const { id = '' } = useParams();
  const [tab, setTab] = useState<'ov' | 'hist'>('ov');
  const o = O(id);
  if (!o) return <Alert k="err">ไม่พบออเดอร์ {id}</Alert>;
  const c = s.db.customers[o.cust], d = getDetail(o), owner = s.role === 'owner';
  const isQ = o.st === 'quote' || o.st === 'expired';
  const idx = STEP_IDX[o.st];
  const firstDue = d.pays.findIndex((p) => p.st === 'due' || p.st === 'partial');
  const remain = o.total - o.paid;
  const openDoc = (no: string) => (no === 'TX-256911-0001' ? nav(`/docs/${no}`) : toast(`เปิด PDF ${no}.pdf (ตัวอย่างใบกำกับภาษีดูได้ที่ TX-256911-0001)`));

  return (
    <>
      <PageHeader code="B-05" title="รายละเอียดออเดอร์" crumb={<><a onClick={() => nav('/orders')}>ออเดอร์</a> / {o.id}</>} />
      <div className="card mb12"><div className="card-b">
        <div className="row wrap between">
          <div>
            <div className="row"><h2 style={{ margin: 0, fontSize: 20 }}>{o.id}</h2><StatusBadge st={o.st} /></div>
            <div className="hint">{c.name} · {c.type} · {c.branch} · สั่งเมื่อ {o.date} · เงื่อนไข {o.term === '50/50' ? 'เคสที่ 2 (50/50)' : 'เคสที่ 1 (100%)'}</div>
          </div>
          <dl className="kv" style={{ gridTemplateColumns: 'auto auto' }}><dt>ยอดรวมทั้งสิ้น</dt><dd className="num b" style={{ fontSize: 18 }}>{fmt(o.total)}</dd></dl>
        </div>
        {o.st !== 'cancel' && (
          <div className="steps" aria-label="ขั้นตอนออเดอร์">
            {STEPS.map((st, i) => {
              const done = i < idx || idx === 4;
              return (
                <Fragment key={st}>
                  {i > 0 && <div className={`step-line ${i <= idx ? 'done' : ''}`} />}
                  <div className={`step ${done ? 'done' : i === idx ? 'cur' : ''}`}>
                    <span className="c">{done ? '✓' : i + 1}</span>{st}{i === 3 && o.st === 'comp' && ' · รอส่งชดเชย'}
                  </div>
                </Fragment>
              );
            })}
          </div>
        )}
      </div></div>
      {d.cancelNote && <div className="mb12"><Alert k="err">{d.cancelNote}</Alert></div>}

      <div className="tabs">
        <button className={`tab ${tab === 'ov' ? 'on' : ''}`} onClick={() => setTab('ov')}>ภาพรวม</button>
        {owner && <button className={`tab ${tab === 'hist' ? 'on' : ''}`} onClick={() => setTab('hist')}>ประวัติ <span className="hint">(เจ้าของเท่านั้น)</span></button>}
      </div>

      {tab === 'hist' && owner ? (
        <div className="card"><table className="t"><thead><tr><th>เวลา</th><th>ผู้ใช้</th><th>การกระทำ</th></tr></thead>
          <tbody>{[...d.hist].reverse().map((h, i) => <tr key={i}><td style={{ whiteSpace: 'nowrap' }}>{h[0]}</td><td>{h[1]}</td><td>{h[2]}</td></tr>)}</tbody></table></div>
      ) : (
        <div className="grid g2">
          <Card title="การชำระเงิน">
            {isQ ? <div className="hint">ยังไม่ออกใบแจ้งหนี้ (รอลูกค้ายืนยันใบเสนอราคา)</div> : (
              <>
                {d.pays.map((p, i) => (
                  <div className="li" key={i}>
                    <div className="sp"><div className="tt">{p.n}</div><div className="ss">{p.info}</div></div>
                    <b className="num">{fmt(p.amt)}</b><PayBadge st={p.st} />
                    {i === firstDue && o.st !== 'cancel' && <button className="btn pri sm" onClick={() => openModal({ type: 'b06', draft: newPaymentDraft(o.id, i) })}>ยืนยันรับเงิน</button>}
                  </div>
                ))}
                <div className="row between mt12" style={{ fontSize: 14 }}>
                  <span>ชำระแล้ว <b className="num">{fmt(o.paid)}</b></span>
                  <span>คงเหลือ <b className={`num ${remain > 0 && o.st !== 'cancel' ? '' : 'green'}`}>{fmt(o.st === 'cancel' ? 0 : remain)}</b></span>
                </div>
                {d.over ? <div className="mt8"><Alert k="info">มีเงินรับเกิน <b>{fmt(d.over)}</b> บาท (รอคืนลูกค้าหรือหักงวดถัดไป)</Alert></div> : null}
              </>
            )}
          </Card>

          <Card title="การจัดส่ง" body={false}>
            <table className="t"><thead><tr><th>สินค้า</th><th className="num">สั่ง</th><th className="num">ส่งแล้ว</th><th className="num">ค้างส่ง</th><th className="num">จองแล้ว</th></tr></thead>
              <tbody>{d.dl.map((l) => <tr key={l.p}><td>{l.p} {P(l.p).name}</td><td className="num">{l.q} แพ็ค</td><td className="num">{l.sent} แพ็ค</td><td className={`num ${l.q - l.sent > 0 && !isQ && o.st !== 'cancel' ? 'b' : ''}`}>{l.q - l.sent} แพ็ค</td><td className="num">{l.res} แพ็ค</td></tr>)}</tbody></table>
            <div className="card-b" style={{ borderTop: '1px solid var(--border)' }}>
              <div className="lbl mb12">รอบส่ง</div>
              {d.rounds.length ? d.rounds.map((r) => (
                <div className="li" key={r.dn}>
                  <div className="sp"><div className="tt">{r.dn} · {r.r}</div><div className="ss">{r.date} · {r.q} แพ็ค</div></div>
                  {r.st === 'ok' ? <Badge k="b-ok">ส่งสำเร็จ</Badge> : r.st === 'fail' ? <Badge k="b-err">ส่งไม่สำเร็จ</Badge> : <Badge k="b-warn">{r.date.startsWith('รอ') ? 'รอสินค้า' : 'รอจัดส่ง'}</Badge>}
                </div>
              )) : <div className="hint">ยังไม่มีรอบส่ง</div>}
              {d.note && <div className="mt8"><Alert k={o.st === 'expired' ? 'err' : 'info'}>{d.note}</Alert></div>}
            </div>
          </Card>

          <Card title="เอกสาร" body={false}>
            <table className="t"><thead><tr><th>เลขที่</th><th>ประเภท</th><th>วันที่</th><th className="num">ยอด</th><th>ต้นฉบับทางไปรษณีย์</th></tr></thead>
              <tbody>{d.docs.map((x) => (
                <tr key={x.no} className="click" onClick={() => openDoc(x.no)}>
                  <td><a>{x.no}</a></td><td>{x.t}</td><td style={{ whiteSpace: 'nowrap' }}>{x.date}</td>
                  <td className="num">{x.amt != null ? fmt(x.amt) : '–'}</td><td className="sub">{x.tax ? x.mail ?? 'รอส่ง' : '–'}</td>
                </tr>
              ))}</tbody></table>
          </Card>

          <Card title="เคลม">
            {d.claims.length ? d.claims.map((k) => (
              <div className="li" key={k.no}>
                <div className="sp"><div className="tt">{k.no} · {k.p} {P(k.p).name} {k.q} แพ็ค</div><div className="ss">{k.date} · บันทึกโดย {k.by}</div></div>
                <Badge k={k.st === 'ส่งแล้ว' ? 'b-ok' : 'b-purple'}>ส่งชดเชย: {k.st}</Badge>
              </div>
            )) : <div className="hint mb12">ไม่มีรายการเคลม</div>}
            {!isQ && o.st !== 'cancel' && (
              <div className="mt8">
                <button className="btn sm" disabled={!d.claimOpen} onClick={() => toast('เปิดฟอร์มบันทึกเคลมที่ลูกค้าแจ้งภายหลัง')}><Icon n="plus" s={16} />บันทึกเคลมที่ลูกค้าแจ้งภายหลัง</button>
                <div className="hint mt8">แจ้งได้ภายใน 7 วันหลังส่งมอบ{d.claimUntil && ` (ถึง ${d.claimUntil})${d.claimOpen ? '' : ' · เกินระยะรับแจ้งแล้ว'}`}</div>
              </div>
            )}
          </Card>
        </div>
      )}
    </>
  );
}
