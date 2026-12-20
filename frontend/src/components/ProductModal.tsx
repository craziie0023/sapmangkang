/** ฟอร์มเพิ่ม/แก้ไขสินค้า (C-01) — บันทึกผ่าน POST/PATCH /api/products */
import { useState, type ReactNode } from 'react';
import { ApiError, createProduct, updateProduct, type Product } from '../api';
import { fmt } from '../lib/format';
import { Icon } from './Icon';
import { Modal } from './Modal';

export default function ProductModal({ product, cats, canSeeCost, nextId, onClose, onSaved }: {
  product: Product | null; cats: string[]; canSeeCost: boolean; nextId: string; onClose: () => void; onSaved: (msg: string) => void;
}) {
  const edit = !!product;
  const [id, setId] = useState(product?.id ?? nextId);
  const [name, setName] = useState(product?.name ?? '');
  const [cat, setCat] = useState(product?.cat ?? (cats[0] ?? ''));
  const [per, setPer] = useState(product?.per ?? '');
  const [price, setPrice] = useState(String(product?.price ?? ''));
  const [rop, setRop] = useState(String(product?.rop ?? 10));
  const [status, setStatus] = useState<'ขาย' | 'เลิกจำหน่าย'>(product?.status ?? 'ขาย');
  const [note, setNote] = useState(product?.note ?? '');
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!id.trim() || !name.trim() || !cat.trim() || !per.trim() || !price) {
      setErr('กรุณากรอกข้อมูลที่จำเป็น (* ) ให้ครบ'); return;
    }
    setSaving(true); setErr('');
    try {
      if (edit) {
        await updateProduct(product!.id, {
          name: name.trim(), category: cat.trim(), per: per.trim(),
          price: Number(price), reorder_point: Number(rop), status, note: note.trim() || null,
        });
      } else {
        await createProduct({
          id: id.trim(), name: name.trim(), category: cat.trim(), per: per.trim(),
          price: Number(price), reorder_point: Number(rop), cost: 0, status, note: note.trim() || null,
        });
      }
      onSaved(edit ? `บันทึกการแก้ไข ${product!.id} แล้ว` : `เพิ่มสินค้า ${id.trim()} แล้ว`);
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'บันทึกข้อมูลไม่สำเร็จ');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal code="C-01" title={edit ? `แก้ไขสินค้า ${product!.id}` : 'เพิ่มสินค้า'} size="lg" onClose={onClose}
      footer={<><span className="sp" />
        <button className="btn" onClick={onClose} disabled={saving}>ยกเลิก</button>
        <button className="btn pri" onClick={save} disabled={saving}>{saving ? 'กำลังบันทึก…' : 'บันทึก'}</button></>}>
      {err && <div className="mb12"><div className="alert a-err"><Icon n="alert" /><div className="sp">{err}</div></div></div>}
      <div className="grid g2">
        <Field label="รหัสสินค้า" req>
          <input className="in" value={id} onChange={(e) => setId(e.target.value)} readOnly={edit}
            placeholder="เช่น P-007" /></Field>
        <Field label="ชื่อสินค้า" req>
          <input className="in" value={name} onChange={(e) => setName(e.target.value)} placeholder="ชื่อสินค้า" /></Field>
        <Field label="หมวดหมู่" req>
          <input className="in" list="cat-list" value={cat} onChange={(e) => setCat(e.target.value)} placeholder="เลือกหรือพิมพ์ใหม่" />
          <datalist id="cat-list">{cats.map((c) => <option key={c} value={c} />)}</datalist></Field>
        <Field label="รายละเอียดใน 1 แพ็ค" req hint="ใช้แสดงผลเท่านั้น ไม่ตัดสต็อกรายชิ้น">
          <input className="in" value={per} onChange={(e) => setPer(e.target.value)} placeholder="เช่น 12 ด้าม" /></Field>
        <Field label="ราคาขายต่อแพ็ค (บาท)" req>
          <input className="in num" type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} /></Field>
        <Field label="จุดสั่งซื้อ (แพ็ค)" req>
          <input className="in num" type="number" value={rop} onChange={(e) => setRop(e.target.value)} /></Field>
        {canSeeCost && (
          <Field label={<>ต้นทุนเฉลี่ยต่อแพ็ค <Icon n="lock" s={13} /></>} hint="ระบบคำนวณจากการรับสินค้า แก้ไขไม่ได้">
            <input className="in num" readOnly value={product ? fmt(product.cost) : 'คำนวณเมื่อรับสินค้า'} /></Field>
        )}
        <Field label="สถานะการขาย">
          <select className="in" value={status} onChange={(e) => setStatus(e.target.value as 'ขาย' | 'เลิกจำหน่าย')}>
            <option>ขาย</option><option>เลิกจำหน่าย</option></select></Field>
        <Field label="หมายเหตุ" full>
          <input className="in" value={note} onChange={(e) => setNote(e.target.value)} placeholder="(ถ้ามี)" /></Field>
      </div>
    </Modal>
  );
}

function Field({ label, req, hint, full, children }: {
  label: ReactNode; req?: boolean; hint?: string; full?: boolean; children: ReactNode;
}) {
  return (
    <div className="f" style={full ? { gridColumn: '1 / -1' } : undefined}>
      <label className={req ? 'req' : ''}>{label}</label>
      {children}
      {hint && <div className="hint">{hint}</div>}
    </div>
  );
}
