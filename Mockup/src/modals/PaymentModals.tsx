/** B-06 ยืนยันรับเงิน → B-08 ยืนยันก่อนออกใบกำกับภาษี */
import { useState } from 'react';
import { channelLabel, confirmPayment, getDetail, previewPaymentDocs, recordCheque } from '../api/mockApi';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';
import { Alert, Field, RadioCard } from '../components/ui';
import { fmt } from '../lib/format';
import { closeModal, O, openModal, toast, useApp, type PaymentDraft } from '../store';
import type { PayChannel } from '../types';

export function newPaymentDraft(oid: string, idx: number): PaymentDraft {
  const p = getDetail(O(oid)!).pays[idx];
  return { oid, idx, ch: 'transfer', recv: p.amt.toFixed(2), date: '2026-11-22', slip: false, acct: 0, bank: 'ธนาคารกรุงเทพ', chqNo: '', chqDate: '2026-11-25' };
}

export function PaymentModal({ draft }: { draft: PaymentDraft }) {
  useApp();
  const [m, setM] = useState<PaymentDraft>(draft);
  const [err, setErr] = useState('');
  const set = (patch: Partial<PaymentDraft>) => setM({ ...m, ...patch });
  const o = O(m.oid)!, p = getDetail(o).pays[m.idx], docs = previewPaymentDocs(m), v = +m.recv || 0;
  const msg = !m.recv ? null
    : v < p.amt ? <Alert k="warn">ยอดยังไม่ครบ (ขาด {fmt(p.amt - v)} บาท) ระบบจะยังไม่ปลดล็อก/ยังไม่ปิดงาน</Alert>
    : v > p.amt ? <Alert k="info">จะบันทึกเป็นเงินรับเกิน {fmt(v - p.amt)} บาท</Alert>
    : <Alert k="ok">ยอดรับครบตามที่ต้องรับ</Alert>;

  const next = () => {
    if (!(v > 0)) return setErr('กรุณากรอกยอดรับจริง');
    if (m.ch === 'transfer' && !m.slip) return setErr('กรุณาแนบรูปสลิปการโอนเงิน');
    openModal({ type: 'b08', draft: m });
  };
  const saveCheque = () => {
    if (!m.chqNo) return setErr('กรุณากรอกเลขที่เช็ค');
    recordCheque(m); closeModal(); toast('บันทึกเช็คแล้ว สถานะ "รอผ่านบัญชี"');
  };
  const ch = (k: PayChannel, t: string, sub: string) => <RadioCard on={m.ch === k} title={t} sub={sub} onClick={() => { set({ ch: k }); setErr(''); }} />;

  return (
    <Modal code="B-06" title={`ยืนยันรับเงิน · ${o.id}`} size="lg"
      footer={<><button className="btn" onClick={closeModal}>ยกเลิก</button><span className="sp" />
        {m.ch === 'cheque' ? <button className="btn pri" onClick={saveCheque}>บันทึกเช็ค (รอผ่านบัญชี)</button> : <button className="btn pri" onClick={next}>ถัดไป: ตรวจข้อมูลก่อนออกเอกสาร</button>}</>}>
      <div className="grid g3 mb12">
        <Field label="งวดที่รับ"><input className="in" readOnly value={p.n} /></Field>
        <Field label="ยอดที่ต้องรับ"><input className="in num b" readOnly value={`${fmt(p.amt)} บาท`} /></Field>
        <Field label="วันที่รับเงิน" req><input className="in" type="date" value={m.date} onChange={(e) => set({ date: e.target.value })} /></Field>
      </div>
      <div className="lbl mb12">ช่องทาง</div>
      <div className="grid g3 mb12" role="radiogroup">{ch('cash', 'เงินสด', 'รับที่สำนักงาน')}{ch('transfer', 'โอนเงิน', 'แนบรูปสลิป')}{ch('cheque', 'เช็ค', 'รอผ่านบัญชีก่อนปลดล็อก')}</div>
      {m.ch === 'transfer' && (
        <div className="grid g2 mb12">
          <Field label="บัญชีปลายทาง" req><select className="in" value={m.acct} onChange={(e) => set({ acct: +e.target.value })}><option value={0}>ธ.กสิกรไทย xxx-x-x1234-x (บัญชีบริษัท)</option><option value={1}>ธ.กรุงเทพ xxx-x-x5678-x</option></select></Field>
          <Field label="รูปสลิป" req><button type="button" className={`drop ${m.slip ? 'ok' : ''}`} onClick={() => set({ slip: true })}><Icon n={m.slip ? 'check' : 'upload'} s={16} /> {m.slip ? 'slip_221169.jpg (แนบแล้ว)' : 'คลิกเพื่อแนบรูปสลิป'}</button></Field>
        </div>
      )}
      {m.ch === 'cheque' && (
        <>
          <div className="grid g3 mb12">
            <Field label="ธนาคาร" req><select className="in" value={m.bank} onChange={(e) => set({ bank: e.target.value })}><option>ธนาคารกรุงเทพ</option><option>ธนาคารกสิกรไทย</option><option>ธนาคารไทยพาณิชย์</option></select></Field>
            <Field label="เลขที่เช็ค" req><input className="in" value={m.chqNo} onChange={(e) => set({ chqNo: e.target.value })} /></Field>
            <Field label="วันที่หน้าเช็ค" req><input className="in" type="date" value={m.chqDate} onChange={(e) => set({ chqDate: e.target.value })} /></Field>
          </div>
          <div className="mb12"><Alert k="info">ระบบจะตั้งสถานะ <b>"รอผ่านบัญชี"</b> และยังไม่ปลดล็อกการจัดส่ง จนกว่าจะกด "เช็คผ่านแล้ว" ในหน้า B-13 (OI-10)</Alert></div>
        </>
      )}
      <div className="grid g2">
        <Field label="ยอดรับจริง (บาท)" req><input className="in num b" style={{ fontSize: 18, height: 44 }} type="number" step="0.01" value={m.recv} onChange={(e) => set({ recv: e.target.value })} /></Field>
        <div style={{ alignSelf: 'end' }}>{msg}</div>
      </div>
      <div className="lbl mt16 mb12">เอกสารที่จะออก</div>
      {docs.length ? (
        <table className="t" style={{ border: '1px solid var(--border)' }}><tbody>{docs.map((x) => (
          <tr key={x.no}><td><b>{x.t}</b><div className="hint">{x.desc}</div></td><td>{x.no}</td><td className="num">{x.before != null ? `${fmt(x.before)} + VAT ${fmt(x.vat)}` : fmt(x.amt)}</td></tr>
        ))}</tbody></table>
      ) : <div className="hint">ยังไม่ออกเอกสาร — ออกใบเสร็จรับเงินเมื่อเช็คผ่านบัญชี</div>}
      {err && <div className="err-t mt8" role="alert">{err}</div>}
    </Modal>
  );
}

export function TaxConfirmModal({ draft }: { draft: PaymentDraft }) {
  const s = useApp();
  const o = O(draft.oid)!, c = s.db.customers[o.cust], docs = previewPaymentDocs(draft);
  const issue = () => {
    const r = confirmPayment(draft);
    closeModal();
    toast(`ออกเอกสาร ${r.docs.join(' และ ')} เรียบร้อย${r.unlocked ? ' · ปลดล็อกการจัดส่งแล้ว' : ''}`);
  };
  return (
    <Modal code="B-08" title="ตรวจข้อมูลก่อนออกใบกำกับภาษี"
      footer={<><button className="btn" onClick={() => openModal({ type: 'b06', draft })}>กลับไปแก้ไข</button><span className="sp" /><button className="btn pri" onClick={issue}><Icon n="tick" s={16} />ตรวจแล้ว ออกเอกสาร</button></>}>
      <p className="hint" style={{ marginTop: 0 }}>ข้อมูลต่อไปนี้จะพิมพ์ลงเอกสาร กรุณาตรวจให้ถูกต้อง · ช่องทาง {channelLabel[draft.ch]}</p>
      <dl className="kv" style={{ fontSize: 15 }}><dt>ชื่อลูกค้า</dt><dd>{c.name}</dd><dt>เลขประจำตัวผู้เสียภาษี</dt><dd>{c.tax}</dd><dt>สำนักงานใหญ่/สาขา</dt><dd>{c.branch}</dd><dt>ที่อยู่</dt><dd>{c.addr}</dd></dl>
      <table className="t mt16" style={{ border: '1px solid var(--border)' }}>
        <thead><tr><th>เอกสาร</th><th className="num">มูลค่า</th><th className="num">VAT 7%</th><th className="num">รวม</th></tr></thead>
        <tbody>{docs.map((x) => <tr key={x.no}><td><b>{x.no}</b><div className="hint">{x.t}</div></td><td className="num">{x.before != null ? fmt(x.before) : '–'}</td><td className="num">{x.before != null ? fmt(x.vat) : '–'}</td><td className="num">{fmt(x.amt)}</td></tr>)}</tbody>
      </table>
      <div className="mt12"><Alert k="warn"><b>ใบกำกับภาษีออกแล้วแก้ไขไม่ได้</b> หากข้อมูลผิดต้องยกเลิกและออกใบใหม่</Alert></div>
    </Modal>
  );
}
