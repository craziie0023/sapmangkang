/** แสดง Modal ตาม state.modal (ฉบับย่อ): รับเงิน B-06/B-08, ฟอร์มสินค้า C-01, PDPA */
import { useState } from 'react';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';
import { Field, Seg } from '../components/ui';
import { fmt } from '../lib/format';
import { closeModal, P, toast, useApp } from '../store';
import { PaymentModal, TaxConfirmModal } from './PaymentModals';

/** C-01 ฟอร์มสินค้า (ต้นทุนเฉลี่ย: เจ้าของเห็นคนเดียว แก้ไขไม่ได้) */
function ProductModal({ id }: { id?: string }) {
  const s = useApp();
  const p = id ? P(id) : undefined, owner = s.role === 'owner';
  const [status, setStatus] = useState<'ขาย' | 'เลิกจำหน่าย'>(p?.status ?? 'ขาย');
  const cats = [...new Set(s.db.products.map((x) => x.cat))];
  return (
    <Modal code="C-01" title={id ? `แก้ไขสินค้า ${id}` : 'เพิ่มสินค้า'} size="lg"
      footer={<><span className="sp" /><button className="btn" onClick={closeModal}>ยกเลิก</button><button className="btn pri" onClick={() => { closeModal(); toast('บันทึกข้อมูลสินค้าแล้ว'); }}>บันทึก</button></>}>
      <div className="grid" style={{ gridTemplateColumns: '160px 1fr' }}>
        <button type="button" className="drop" style={{ height: 150 }}><Icon n="camera" s={28} /><br />รูปสินค้า<br /><span className="hint">คลิกเพื่ออัปโหลด</span></button>
        <div className="grid g2">
          <Field label="รหัสสินค้า" req><input className="in" defaultValue={p?.id ?? 'P-007'} readOnly={!!id} /></Field>
          <Field label="ชื่อสินค้า" req><input className="in" defaultValue={p?.name} /></Field>
          <Field label="หมวดหมู่" req><select className="in" defaultValue={p?.cat}>{cats.map((c) => <option key={c}>{c}</option>)}</select></Field>
          <Field label="รายละเอียดใน 1 แพ็ค" req hint="ใช้แสดงผลเท่านั้น ไม่ตัดสต็อกรายชิ้น"><input className="in" defaultValue={p?.per} placeholder="เช่น ปากกา 12 ด้าม" /></Field>
          <Field label="ราคาขายต่อแพ็ค (บาท)" req><input className="in num" type="number" step="0.01" defaultValue={p?.price} /></Field>
          <Field label="จุดสั่งซื้อ (แพ็ค)" req><input className="in num" type="number" defaultValue={p?.rop ?? 10} /></Field>
          {owner && <Field label={<>ต้นทุนเฉลี่ยต่อแพ็ค <Icon n="lock" s={13} /></>} hint="เจ้าของเห็นคนเดียว · ระบบคำนวณจากการรับสินค้า แก้ไขไม่ได้"><input className="in num" readOnly value={p ? fmt(p.cost) : 'คำนวณเมื่อรับสินค้า'} /></Field>}
          <Field label="สถานะการขาย"><Seg value={status} onChange={setStatus} options={[['ขาย', 'ขาย'], ['เลิกจำหน่าย', 'เลิกจำหน่าย']]} /></Field>
        </div>
      </div>
    </Modal>
  );
}

export function ModalHost() {
  const { modal: m } = useApp();
  if (!m) return null;
  switch (m.type) {
    case 'b06': return <PaymentModal key={JSON.stringify(m.draft)} draft={m.draft} />;
    case 'b08': return <TaxConfirmModal draft={m.draft} />;
    case 'product': return <ProductModal id={m.id} />;
    case 'pdpa': return (
      <Modal code="A-01" title="ประกาศความเป็นส่วนตัว (PDPA)" footer={<><span className="sp" /><button className="btn pri" onClick={closeModal}>รับทราบ</button></>}>
        <p>โรงงานทรัพย์มั่งคั่งเก็บข้อมูลส่วนบุคคลของพนักงานและลูกค้า (ชื่อ อีเมล เบอร์โทร ที่อยู่ และประวัติการใช้งานระบบ) เพื่อใช้ในงานขาย การจัดส่ง และการออกเอกสารภาษีเท่านั้น</p>
        <p className="hint">ข้อความฉบับจริงจะได้รับจากผู้ว่าจ้าง (ข้อความนี้เป็นตัวอย่างใน Mockup)</p>
      </Modal>
    );
  }
}
