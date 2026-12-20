/** B-01 ลูกค้า — รายชื่อลูกค้า + เพิ่มลูกค้าใหม่ (ฝ่ายขาย + เจ้าของกิจการ) */
import { useEffect, useMemo, useState } from 'react';
import { ApiError, createCustomer, hasRole, listBizCustomers, type AuthUser, type BizCustomer } from '../../api';
import { Icon } from '../../components/Icon';
import { Modal } from '../../components/Modal';

export default function Customers({ user }: { user: AuthUser }) {
  const [list, setList] = useState<BizCustomer[]>([]);
  const [q, setQ] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);
  const [flash, setFlash] = useState('');
  const [open, setOpen] = useState(false);
  const canAdd = hasRole(user, 'sales') || hasRole(user, 'owner');

  const load = () => {
    setLoading(true); setErr('');
    listBizCustomers()
      .then(setList)
      .catch((e) => setErr(e instanceof ApiError ? e.message : 'โหลดข้อมูลไม่สำเร็จ'))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const rows = useMemo(
    () => list.filter((c) => !q || `${c.id} ${c.name} ${c.tax} ${c.tel}`.toLowerCase().includes(q.toLowerCase())),
    [list, q],
  );

  const header = (
    <div className="ph">
      <div>
        <h1><span className="code">B-01</span>ลูกค้า</h1>
        <div className="sub">รายชื่อลูกค้าทั้งหมด · ใช้เลือกตอนออกเอกสารขาย</div>
      </div>
      {canAdd && (
        <div className="act"><button className="btn pri" onClick={() => setOpen(true)}><Icon n="plus" s={16} />เพิ่มลูกค้าใหม่</button></div>
      )}
    </div>
  );

  if (loading) return <>{header}<div className="empty">กำลังโหลดข้อมูล…</div></>;

  return (
    <>{header}
      {flash && <div className="mb12"><div className="alert a-ok"><Icon n="check" /><div className="sp">{flash}</div></div></div>}
      {err && <div className="mb12"><div className="alert a-err"><Icon n="alert" /><div className="sp">{err}</div></div></div>}

      <div className="card">
        <div className="card-b" style={{ paddingBottom: 0 }}>
          <div className="row wrap mb12"><div className="f sp"><label>ค้นหา</label>
            <input className="in" placeholder="รหัส ชื่อ เลขภาษี หรือเบอร์โทร" value={q} onChange={(e) => setQ(e.target.value)} /></div></div>
        </div>
        <div className="tbl-wrap"><table className="t">
          <thead><tr><th>รหัส</th><th>ชื่อบริษัท / ลูกค้า</th><th>เลขประจำตัวผู้เสียภาษี</th><th>เบอร์โทรศัพท์</th><th>ที่อยู่</th></tr></thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.id}>
                <td className="b">{c.id}</td>
                <td>{c.name}<div className="hint">{c.branch}</div></td>
                <td>{c.tax || <span className="muted">–</span>}</td>
                <td>{c.tel || <span className="muted">–</span>}</td>
                <td className="sub">{c.addr || <span className="muted">–</span>}</td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={5}><div className="empty">ไม่พบลูกค้า</div></td></tr>}
          </tbody>
        </table></div>
        <div className="card-b hint">แสดง {rows.length} ราย</div>
      </div>

      {open && <AddCustomerModal onClose={() => setOpen(false)}
        onDone={(c) => { setOpen(false); setFlash(`เพิ่มลูกค้า ${c.id} ${c.name} สำเร็จ`); load(); }} />}
    </>
  );
}

function AddCustomerModal({ onClose, onDone }: { onClose: () => void; onDone: (c: BizCustomer) => void }) {
  const [name, setName] = useState('');
  const [tax, setTax] = useState('');
  const [tel, setTel] = useState('');
  const [addr, setAddr] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const save = async () => {
    if (!name.trim()) return setErr('กรุณากรอกชื่อบริษัท / ลูกค้า');
    setBusy(true); setErr('');
    try {
      onDone(await createCustomer({ name: name.trim(), tax_id: tax.trim(), tel: tel.trim(), address: addr.trim() }));
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'บันทึกไม่สำเร็จ');
      setBusy(false);
    }
  };

  return (
    <Modal code="B-01" title="เพิ่มลูกค้าใหม่" onClose={onClose}
      footer={<><button className="btn" onClick={onClose} disabled={busy}>ยกเลิก</button><span className="sp" />
        <button className="btn pri" onClick={save} disabled={busy}>{busy ? 'กำลังบันทึก…' : 'บันทึกลูกค้า'}</button></>}>
      <div className="f mb12"><label className="req">ชื่อบริษัท / ลูกค้า</label>
        <input className="in" value={name} onChange={(e) => setName(e.target.value)} placeholder="เช่น บริษัท ตัวอย่าง จำกัด" autoFocus /></div>
      <div className="f mb12"><label>เลขประจำตัวผู้เสียภาษี</label>
        <input className="in" value={tax} onChange={(e) => setTax(e.target.value)} placeholder="0-0000-00000-00-0" /></div>
      <div className="f mb12"><label>เบอร์โทรศัพท์</label>
        <input className="in" value={tel} onChange={(e) => setTel(e.target.value)} placeholder="เช่น 02-000-0000" /></div>
      <div className="f"><label>ที่อยู่</label>
        <textarea className="in" rows={3} value={addr} onChange={(e) => setAddr(e.target.value)}
          placeholder="บ้านเลขที่ ถนน แขวง/ตำบล เขต/อำเภอ จังหวัด รหัสไปรษณีย์" /></div>
      {err && <div className="err-t mt8" role="alert">{err}</div>}
    </Modal>
  );
}
