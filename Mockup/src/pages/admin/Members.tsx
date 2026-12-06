/** E-04 จัดการสมาชิกและสิทธิ์ (เจ้าของเท่านั้น) */
import { useState } from 'react';
import { Icon } from '../../components/Icon';
import { Badge, Card, PageHeader } from '../../components/ui';
import { ROLES } from '../../data/seed';
import { toast } from '../../store';
import type { Role } from '../../types';

interface Member { u: string; email: string; role: Role; active: boolean; last: string }
const MEMBERS: Member[] = [
  { u: 'khun.se', email: 'se@sm-factory.example', role: 'owner', active: true, last: 'วันนี้ 09:12' },
  { u: 'somying', email: 'somying@sm-factory.example', role: 'sales', active: true, last: 'วันนี้ 08:40' },
  { u: 'somchai', email: 'somchai@sm-factory.example', role: 'wh', active: true, last: 'เมื่อวาน 17:05' },
  { u: 'somsak', email: 'somsak@sm-factory.example', role: 'driver', active: false, last: '19 พ.ย. 2569 16:40' },
];

/** สิทธิ์ตามตำแหน่ง (ดูอย่างเดียว ตามข้อ 2.1) */
const ROLE_COLS: Role[] = ['owner', 'sales', 'wh', 'driver'];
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

export default function Members() {
  const [tab, setTab] = useState<'users' | 'perm'>('users');

  return (
    <>
      <PageHeader code="E-04" title="จัดการสมาชิกและสิทธิ์" sub="เฉพาะเจ้าของกิจการ · เพิ่ม/ระงับผู้ใช้ และดูสิทธิ์ตามตำแหน่ง"
        actions={<button className="btn pri" onClick={() => toast('เปิดฟอร์มเพิ่มสมาชิก · ระบบจะส่งอีเมลเชิญให้ตั้งรหัสผ่านครั้งแรก')}><Icon n="plus" s={16} />เพิ่มสมาชิก</button>} />
      <div className="tabs">
        <button className={`tab ${tab === 'users' ? 'on' : ''}`} onClick={() => setTab('users')}>รายชื่อสมาชิก <span className="cnt">{MEMBERS.length}</span></button>
        <button className={`tab ${tab === 'perm' ? 'on' : ''}`} onClick={() => setTab('perm')}>สิทธิ์ตามตำแหน่ง</button>
      </div>

      {tab === 'users' ? (
        <Card body={false}>
          <table className="t">
            <thead><tr><th>ชื่อ</th><th>อีเมล</th><th>ตำแหน่ง</th><th>สถานะ</th><th>เข้าใช้ล่าสุด</th><th></th></tr></thead>
            <tbody>{MEMBERS.map((m) => (
              <tr key={m.u}>
                <td><div className="row"><span className="avatar">{ROLES[m.role].av}</span><div><b>{ROLES[m.role].name}</b><div className="hint">{m.u}</div></div></div></td>
                <td>{m.email}</td>
                <td>{ROLES[m.role].title}</td>
                <td>{m.active ? <Badge k="b-ok">ใช้งาน</Badge> : <Badge k="b-gray">ระงับ</Badge>}</td>
                <td className="sub">{m.last}</td>
                <td><div className="row" style={{ gap: 6, justifyContent: 'flex-end' }}>
                  <button className="btn sm" onClick={() => toast(`ส่งลิงก์ตั้งรหัสผ่านใหม่ให้ ${ROLES[m.role].name} แล้ว`)}>รีเซ็ตรหัสผ่าน</button>
                  <button className="btn sm danger" onClick={() => toast(`${m.active ? 'ระงับ' : 'เปิดใช้งาน'}บัญชี ${ROLES[m.role].name} แล้ว`)}>{m.active ? 'ระงับ' : 'เปิดใช้งาน'}</button>
                </div></td>
              </tr>
            ))}</tbody>
          </table>
          <div className="card-b hint">ทั้งหมด {MEMBERS.length} คน · เพิ่มสมาชิกแล้วระบบจะส่งอีเมลเชิญให้ตั้งรหัสผ่านครั้งแรก</div>
        </Card>
      ) : (
        <Card title={<><Icon n="lock" />สิทธิ์การเข้าถึงตามตำแหน่ง (ดูอย่างเดียว)</>} body={false}>
          <div className="tbl-wrap"><table className="t">
            <thead><tr><th>ความสามารถ</th>{ROLE_COLS.map((r) => <th key={r} className="num" style={{ textAlign: 'center' }}>{ROLES[r].short}</th>)}</tr></thead>
            <tbody>{PERMS.map(([label, cells]) => (
              <tr key={label}>
                <td>{label}</td>
                {cells.map((ok, i) => <td key={i} style={{ textAlign: 'center', color: ok ? 'var(--ok)' : '#D4D4D4' }}>{ok ? <Icon n="tick" s={16} /> : '—'}</td>)}
              </tr>
            ))}</tbody>
          </table></div>
          <div className="card-b hint">สิทธิ์กำหนดตามตำแหน่ง (ข้อ 2.1) · แก้ไขได้เมื่อเชื่อมหลังบ้านจริง</div>
        </Card>
      )}
    </>
  );
}
