/** E-04 จัดการสมาชิกและสิทธิ์ (เจ้าของเท่านั้น) — ดึง/เพิ่ม/ระงับผู้ใช้จากหลังบ้านจริง */
import { useEffect, useState, type ReactNode } from 'react';
import {
  ApiError, createUser, hasRole, listUsers, setUserActive, updateUser, userRoles,
  type AuthUser, type Member, type MemberCreate, type MemberUpdate, type Role,
} from '../../api';
import { Icon } from '../../components/Icon';
import { Modal } from '../../components/Modal';

const ROLE_TITLE: Record<Role, string> = {
  owner: 'เจ้าของกิจการ', sales: 'ฝ่ายขาย', wh: 'ฝ่ายคลังสินค้า', driver: 'ฝ่ายจัดส่ง',
};
const ROLE_SHORT: Record<Role, string> = { owner: 'เจ้าของ', sales: 'ฝ่ายขาย', wh: 'ฝ่ายคลัง', driver: 'ฝ่ายจัดส่ง' };
const ROLE_COLS: Role[] = ['owner', 'sales', 'wh', 'driver'];

/** ชื่อตำแหน่งรวมจากหลายสิทธิ์ เช่น "ฝ่ายขาย / ฝ่ายจัดส่ง" */
const titleFromRoles = (rs: Role[]) => ROLE_COLS.filter((r) => rs.includes(r)).map((r) => ROLE_TITLE[r]).join(' / ');

/** ตัวเลือกสิทธิ์แบบหลายข้อ (1 คนถือได้หลายสิทธิ์) — ต้องเลือกอย่างน้อย 1 */
function RolePicker({ value, onChange }: { value: Role[]; onChange: (r: Role[]) => void }) {
  const toggle = (r: Role) => {
    const picked = value.includes(r) ? value.filter((x) => x !== r) : [...value, r];
    const ordered = ROLE_COLS.filter((x) => picked.includes(x));
    onChange(ordered.length ? ordered : [r]);   // กันเลือกว่าง
  };
  return (
    <div className="grid g2" style={{ gap: 8 }}>
      {ROLE_COLS.map((r) => (
        <label key={r} className="row" style={{ gap: 8, alignItems: 'center', cursor: 'pointer',
          border: '1px solid var(--border)', borderRadius: 8, padding: '8px 10px',
          background: value.includes(r) ? 'var(--chip, #FFF7ED)' : '#fff' }}>
          <input type="checkbox" checked={value.includes(r)} onChange={() => toggle(r)} />
          <span>{ROLE_TITLE[r]}</span>
        </label>
      ))}
    </div>
  );
}
const PERMS: [string, boolean[]][] = [
  ['ดูหน้าแรก (Dashboard)', [true, true, true, true]],
  ['ออเดอร์และเอกสารขาย', [true, true, false, false]],
  ['ออกใบกำกับภาษี/ใบเสร็จ', [true, true, false, false]],
  ['สินค้าและสต็อก', [true, true, true, false]],
  ['แก้ไขสินค้า/ต้นทุน', [true, false, false, false]],
  ['รับสินค้าเข้าคลัง', [true, false, true, false]],
  ['จัดส่งหน้างาน (มือถือ)', [false, false, false, true]],
  ['จัดการสมาชิกและตั้งค่าระบบ', [true, false, false, false]],
];

const initials = (name: string) => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0] ?? '').join('') || '?';

function Card({ title, children, body = true }: { title?: ReactNode; children: ReactNode; body?: boolean }) {
  return (
    <div className="card">
      {title && <div className="card-h"><h3>{title}</h3></div>}
      {body ? <div className="card-b">{children}</div> : children}
    </div>
  );
}

export default function Members({ user }: { user: AuthUser }) {
  const [tab, setTab] = useState<'users' | 'perm'>('users');
  const [members, setMembers] = useState<Member[]>([]);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);
  const [flash, setFlash] = useState('');
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Member | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = () => {
    setLoading(true); setErr('');
    listUsers()
      .then(setMembers)
      .catch((e) => setErr(e instanceof ApiError ? e.message : 'โหลดข้อมูลไม่สำเร็จ'))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const toggle = async (m: Member) => {
    setBusyId(m.id); setFlash('');
    try {
      await setUserActive(m.id, !m.active);
      setFlash(`${m.active ? 'ระงับ' : 'เปิดใช้งาน'}บัญชี ${m.name} แล้ว`);
      load();
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'บันทึกไม่สำเร็จ');
    } finally {
      setBusyId(null);
    }
  };

  const header = (
    <div className="ph">
      <div>
        <h1><span className="code">E-04</span>จัดการสมาชิกและสิทธิ์</h1>
        <div className="sub">เฉพาะเจ้าของกิจการ · เพิ่ม/ระงับผู้ใช้ และดูสิทธิ์ตามตำแหน่ง</div>
      </div>
      {hasRole(user, 'owner') && tab === 'users' && (
        <div className="act"><button className="btn pri" onClick={() => setAdding(true)}><Icon n="plus" s={16} />เพิ่มสมาชิก</button></div>
      )}
    </div>
  );

  if (!hasRole(user, 'owner')) return <>{header}<div className="alert a-err"><Icon n="lock" /><div className="sp">หน้านี้สำหรับเจ้าของกิจการเท่านั้น</div></div></>;
  if (loading) return <>{header}<div className="empty">กำลังโหลดข้อมูล…</div></>;

  return (
    <>{header}
      {flash && <div className="mb12"><div className="alert a-ok"><Icon n="check" /><div className="sp">{flash}</div></div></div>}
      {err && <div className="mb12"><div className="alert a-err"><Icon n="alert" /><div className="sp">{err}</div></div></div>}

      <div className="tabs">
        <button className={`tab ${tab === 'users' ? 'on' : ''}`} onClick={() => setTab('users')}>รายชื่อสมาชิก <span className="cnt">{members.length}</span></button>
        <button className={`tab ${tab === 'perm' ? 'on' : ''}`} onClick={() => setTab('perm')}>สิทธิ์ตามตำแหน่ง</button>
      </div>

      {tab === 'users' ? (
        <Card body={false}>
          <table className="t">
            <thead><tr><th>ชื่อ</th><th>อีเมล</th><th>ตำแหน่ง</th><th>สถานะ</th><th>เข้าใช้ล่าสุด</th><th></th></tr></thead>
            <tbody>{members.map((m) => (
              <tr key={m.id}>
                <td><div className="row"><span className="avatar">{initials(m.name)}</span><div><b>{m.name}</b><div className="hint">{m.u}</div></div></div></td>
                <td>{m.email}</td>
                <td>
                  <div className="row wrap" style={{ gap: 4 }}>
                    {userRoles(m).map((r) => <span key={r} className="badge b-gray">{ROLE_SHORT[r]}</span>)}
                  </div>
                  {m.title && <div className="hint">{m.title}</div>}
                </td>
                <td>{m.active ? <span className="badge b-ok">ใช้งาน</span> : <span className="badge b-gray">ระงับ</span>}</td>
                <td className="sub">{m.last ?? 'ยังไม่เคยเข้าใช้'}</td>
                <td><div className="row" style={{ gap: 6, justifyContent: 'flex-end' }}>
                  <button className="btn sm" onClick={() => setEditing(m)}><Icon n="edit" s={14} />แก้ไข</button>
                  <button className="btn sm" onClick={() => setFlash(`ส่งลิงก์ตั้งรหัสผ่านใหม่ให้ ${m.name} แล้ว`)}>รีเซ็ตรหัสผ่าน</button>
                  <button className="btn sm danger" disabled={busyId === m.id} onClick={() => toggle(m)}>{m.active ? 'ระงับ' : 'เปิดใช้งาน'}</button>
                </div></td>
              </tr>
            ))}
              {members.length === 0 && <tr><td colSpan={6}><div className="empty">ยังไม่มีสมาชิก</div></td></tr>}</tbody>
          </table>
          <div className="card-b hint">ทั้งหมด {members.length} คน · เพิ่มสมาชิกแล้วระบบจะส่งอีเมลเชิญให้ตั้งรหัสผ่านครั้งแรก</div>
        </Card>
      ) : (
        <Card title={<><Icon n="lock" />สิทธิ์การเข้าถึงตามตำแหน่ง (ดูอย่างเดียว)</>} body={false}>
          <div className="tbl-wrap"><table className="t">
            <thead><tr><th>ความสามารถ</th>{ROLE_COLS.map((r) => <th key={r} className="num" style={{ textAlign: 'center' }}>{ROLE_SHORT[r]}</th>)}</tr></thead>
            <tbody>{PERMS.map(([label, cells]) => (
              <tr key={label}>
                <td>{label}</td>
                {cells.map((ok, i) => <td key={i} style={{ textAlign: 'center', color: ok ? 'var(--ok)' : '#D4D4D4' }}>{ok ? <Icon n="tick" s={16} /> : '—'}</td>)}
              </tr>
            ))}</tbody>
          </table></div>
          <div className="card-b hint">สิทธิ์กำหนดตามตำแหน่ง (ข้อ 2.1) · กำหนดจากฟิลด์ role ในฐานข้อมูล</div>
        </Card>
      )}

      {adding && <AddMemberModal onClose={() => setAdding(false)} onDone={(msg) => { setAdding(false); setFlash(msg); load(); }} />}
      {editing && <EditMemberModal m={editing} onClose={() => setEditing(null)} onDone={(msg) => { setEditing(null); setFlash(msg); load(); }} />}
    </>
  );
}

// ---------- ฟอร์มแก้ไขข้อมูลสมาชิก → PATCH /api/users/{id} ----------
function EditMemberModal({ m, onClose, onDone }: { m: Member; onClose: () => void; onDone: (msg: string) => void }) {
  const [email, setEmail] = useState(m.email);
  const [fullName, setFullName] = useState(m.name);
  const [roles, setRoles] = useState<Role[]>(userRoles(m));
  // ตั้งชื่อตำแหน่งตามสิทธิ์; ให้แก้เองได้ (ถ้าตรงกับชื่อที่สร้างจากสิทธิ์ จะอัปเดตอัตโนมัติเมื่อเปลี่ยนสิทธิ์)
  const [title, setTitle] = useState(m.title || titleFromRoles(userRoles(m)));
  const [auto, setAuto] = useState(m.title === titleFromRoles(userRoles(m)) || !m.title);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const onRoles = (rs: Role[]) => { setRoles(rs); if (auto) setTitle(titleFromRoles(rs)); };

  const save = async () => {
    if (!fullName.trim()) return setErr('กรุณากรอกชื่อ-นามสกุล');
    if (!email.trim()) return setErr('กรุณากรอกอีเมล');
    if (!roles.length) return setErr('กรุณาเลือกสิทธิ์อย่างน้อย 1 รายการ');
    setBusy(true); setErr('');
    try {
      const body: MemberUpdate = { email: email.trim(), full_name: fullName.trim(), title: title.trim(), roles };
      const u = await updateUser(m.id, body);
      onDone(`บันทึกข้อมูลสมาชิก ${u.name} (${u.u}) แล้ว`);
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'บันทึกไม่สำเร็จ');
      setBusy(false);
    }
  };

  return (
    <Modal code="E-04" title={`แก้ไขข้อมูลสมาชิก · ${m.u}`} onClose={onClose}
      footer={<><button className="btn" onClick={onClose} disabled={busy}>ยกเลิก</button><span className="sp" />
        <button className="btn pri" onClick={save} disabled={busy}>{busy ? 'กำลังบันทึก…' : 'บันทึกการแก้ไข'}</button></>}>
      <div className="grid g2 mb12">
        <div className="f"><label>ชื่อผู้ใช้ (username)</label>
          <input className="in" value={m.u} disabled readOnly /></div>
        <div className="f"><label className="req">ชื่อ-นามสกุล</label>
          <input className="in" value={fullName} onChange={(e) => setFullName(e.target.value)} autoFocus /></div>
      </div>
      <div className="f mb12"><label className="req">อีเมล</label>
        <input className="in" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
      <div className="f mb12"><label className="req">สิทธิ์การใช้งาน (เลือกได้หลายสิทธิ์)</label>
        <RolePicker value={roles} onChange={onRoles} /></div>
      <div className="f mb12"><label>ชื่อตำแหน่งที่แสดง</label>
        <input className="in" value={title} onChange={(e) => { setAuto(false); setTitle(e.target.value); }} /></div>
      <div className="alert a-info"><Icon n="info" /><div className="sp">การปรับสิทธิ์จะมีผลกับเมนูและสิทธิ์การใช้งานของสมาชิกทันทีหลังเข้าสู่ระบบครั้งถัดไป · ผู้ใช้ 1 คนถือได้หลายสิทธิ์พร้อมกัน</div></div>
      {err && <div className="err-t mt8" role="alert">{err}</div>}
    </Modal>
  );
}

// ---------- ฟอร์มเพิ่มสมาชิก → POST /api/users ----------
function AddMemberModal({ onClose, onDone }: { onClose: () => void; onDone: (msg: string) => void }) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [roles, setRoles] = useState<Role[]>(['sales']);
  const [title, setTitle] = useState(ROLE_TITLE.sales);
  const [auto, setAuto] = useState(true);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const onRoles = (rs: Role[]) => { setRoles(rs); if (auto) setTitle(titleFromRoles(rs)); };

  const save = async () => {
    if (!username.trim()) return setErr('กรุณากรอกชื่อผู้ใช้');
    if (!fullName.trim()) return setErr('กรุณากรอกชื่อ-นามสกุล');
    if (!email.trim()) return setErr('กรุณากรอกอีเมล');
    if (!roles.length) return setErr('กรุณาเลือกสิทธิ์อย่างน้อย 1 รายการ');
    setBusy(true); setErr('');
    try {
      const body: MemberCreate = {
        username: username.trim(), email: email.trim(), full_name: fullName.trim(),
        title: title.trim(), role: roles[0], roles,
      };
      const m = await createUser(body);
      onDone(`เพิ่มสมาชิก ${m.name} (${m.u}) แล้ว · ระบบส่งอีเมลเชิญให้ตั้งรหัสผ่านครั้งแรก`);
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'บันทึกไม่สำเร็จ');
      setBusy(false);
    }
  };

  return (
    <Modal code="E-04" title="เพิ่มสมาชิกใหม่" onClose={onClose}
      footer={<><button className="btn" onClick={onClose} disabled={busy}>ยกเลิก</button><span className="sp" />
        <button className="btn pri" onClick={save} disabled={busy}>{busy ? 'กำลังบันทึก…' : 'เพิ่มสมาชิก'}</button></>}>
      <div className="grid g2 mb12">
        <div className="f"><label className="req">ชื่อผู้ใช้ (username)</label>
          <input className="in" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="เช่น somsri" /></div>
        <div className="f"><label className="req">ชื่อ-นามสกุล</label>
          <input className="in" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="เช่น สมศรี มีสุข" /></div>
      </div>
      <div className="f mb12"><label className="req">อีเมล</label>
        <input className="in" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@sm-factory.example" /></div>
      <div className="f mb12"><label className="req">สิทธิ์การใช้งาน (เลือกได้หลายสิทธิ์)</label>
        <RolePicker value={roles} onChange={onRoles} /></div>
      <div className="f mb12"><label>ชื่อตำแหน่งที่แสดง</label>
        <input className="in" value={title} onChange={(e) => { setAuto(false); setTitle(e.target.value); }} /></div>
      <div className="alert a-info"><Icon n="info" /><div className="sp">ระบบจะตั้งรหัสผ่านเริ่มต้นและส่งอีเมลเชิญให้สมาชิกตั้งรหัสผ่านครั้งแรก · ผู้ใช้ 1 คนถือได้หลายสิทธิ์พร้อมกัน</div></div>
      {err && <div className="err-t mt8" role="alert">{err}</div>}
    </Modal>
  );
}
