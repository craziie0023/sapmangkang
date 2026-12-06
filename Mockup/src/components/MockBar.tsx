/** แถบเครื่องมือ Mockup (ไม่อยู่ในระบบจริง): สลับตำแหน่งผู้ใช้ และเลือกหน้าจอ */
import { useLocation, useNavigate } from 'react-router-dom';
import { ROLES } from '../data/seed';
import { codeFromPath, GROUPS, SCREENS } from '../lib/screens';
import { commit, setRole, state, useApp, type ModalState } from '../store';
import type { Role } from '../types';
import { newPaymentDraft } from '../modals/PaymentModals';

const ROLE_PILLS: Role[] = ['owner', 'sales', 'wh'];
const MODAL_CODE: Record<string, string> = { b06: 'B-06', b08: 'B-08', product: 'C-01', pdpa: 'A-01' };

/** หน้าที่เปิดเป็น Modal หรือมีพารามิเตอร์ ต้องรู้ว่าจะไปหน้าไหนก่อน */
const JUMP: Record<string, { to: string; modal?: () => ModalState }> = {
  'B-05': { to: '/orders/SO-256911-0001' },
  'B-06': { to: '/orders/SO-256911-0001', modal: () => ({ type: 'b06', draft: newPaymentDraft('SO-256911-0001', 1) }) },
  'B-08': { to: '/orders/SO-256911-0002', modal: () => ({ type: 'b08', draft: { ...newPaymentDraft('SO-256911-0002', 0), ch: 'transfer', slip: true } }) },
  'B-09': { to: '/docs/TX-256911-0001' },
};

export function useJump() {
  const nav = useNavigate();
  return (code: string) => {
    const sc = SCREENS[code];
    state.modal = null; state.notifOpen = false;
    if (!sc.auth && !sc.r.includes(state.role)) state.role = sc.r[0];
    const j = JUMP[code];
    nav(j ? j.to : sc.path!);
    if (j?.modal) state.modal = j.modal();
    commit();
  };
}

export function MockBar() {
  const s = useApp();
  const loc = useLocation();
  const nav = useNavigate();
  const jump = useJump();
  const code = s.modal ? MODAL_CODE[s.modal.type] ?? codeFromPath(loc.pathname) : codeFromPath(loc.pathname);
  const sc = SCREENS[code];

  const changeRole = (r: Role) => {
    state.modal = null;
    setRole(r);
    if (sc.auth || !sc.r.includes(r)) nav('/dashboard');
  };

  return (
    <div id="mk">
      <span className="tag">MOCKUP</span>
      <div className="grp"><span>ตำแหน่ง</span>
        {ROLE_PILLS.map((r) => (
          <button key={r} className={`pill ${s.role === r && !sc.auth ? 'on' : ''}`} onClick={() => changeRole(r)}>{ROLES[r].short}</button>
        ))}
      </div>
      <div className="grp"><span>ไปหน้า</span>
        <select value={code} onChange={(e) => jump(e.target.value)} aria-label="เลือกหน้าจอ">
          {Object.entries(GROUPS).map(([g, label]) => {
            const codes = Object.keys(SCREENS).filter((k) => k[0] === g);
            if (!codes.length) return null;
            return <optgroup key={g} label={label}>{codes.map((k) => <option key={k} value={k}>{k} {SCREENS[k].t}</option>)}</optgroup>;
          })}
        </select>
      </div>
      <div className="cur"><b>{code}</b>{sc.t}</div>
    </div>
  );
}
