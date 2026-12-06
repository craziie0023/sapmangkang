/** ชิ้นส่วนหน้าจอพื้นฐาน (Design system ตามข้อ 8) */
import type { ReactNode } from 'react';
import type { OrderStatus, PayState } from '../types';
import { Icon } from './Icon';
import { Sparkline } from './Charts';

export const STATUS_LABEL: Record<OrderStatus, string> = {
  quote: 'ใบเสนอราคา', expired: 'ใบเสนอราคาหมดอายุ', pending: 'รอชำระเงิน', ready: 'พร้อมส่ง',
  partial: 'ส่งบางส่วน', comp: 'รอส่งชดเชย', closed: 'ปิดงาน', cancel: 'ยกเลิก',
};
/** ป้ายสถานะออเดอร์ (ข้อ 8.2) — มีข้อความกำกับทุกครั้ง ไม่ใช้สีอย่างเดียว */
export const StatusBadge = ({ st }: { st: OrderStatus }) => <span className={`badge s-${st}`}>{STATUS_LABEL[st]}</span>;
export const Badge = ({ k, children }: { k: string; children: ReactNode }) => <span className={`badge ${k}`}>{children}</span>;
export function PayBadge({ st }: { st: PayState }) {
  const m: Record<PayState, [string, string]> = {
    paid: ['b-ok', 'รับแล้ว'], due: ['b-warn', 'รอชำระ'], wait: ['b-gray', 'ยังไม่ถึงกำหนด'],
    cheque: ['b-info', 'เช็ครอผ่านบัญชี'], partial: ['b-warn', 'รับบางส่วน'], void: ['s-cancel', 'ยกเลิก'],
  };
  return <Badge k={m[st][0]}>{m[st][1]}</Badge>;
}
export function Alert({ k, children, icon }: { k: 'warn' | 'err' | 'ok' | 'info'; children: ReactNode; icon?: string }) {
  const def = { warn: 'alert', err: 'alert', ok: 'check', info: 'info' }[k];
  return <div className={`alert a-${k}`} role={k === 'err' ? 'alert' : undefined}><Icon n={icon ?? def} /><div className="sp">{children}</div></div>;
}
/** หัวหน้า: รหัสหน้าจอ + ชื่อ + ปุ่มด้านขวา */
export function PageHeader({ code, title, sub, actions, crumb }: { code: string; title: ReactNode; sub?: ReactNode; actions?: ReactNode; crumb?: ReactNode }) {
  return (
    <div className="ph">
      <div>
        {crumb && <div className="crumb">{crumb}</div>}
        <h1><span className="code">{code}</span>{title}</h1>
        {sub && <div className="sub">{sub}</div>}
      </div>
      {actions && <div className="act">{actions}</div>}
    </div>
  );
}
/** การ์ดตัวเลข: dark = การ์ดเด่นพื้นดำ, spark = เส้นแนวโน้มเล็กมุมขวา */
export function Kpi({ label, value, sub, icon, onClick, dark, spark }: { label: string; value: ReactNode; sub: ReactNode; icon?: string; onClick?: () => void; dark?: boolean; spark?: number[] }) {
  return (
    <button className={`kpi ${dark ? 'dark' : ''}`} onClick={onClick} type="button">
      {icon && <div className="k-ic"><Icon n={icon} s={20} /></div>}
      <div className="k-l">{label}</div>
      <div className="k-v">{value}</div>
      <div className="k-s">{sub}</div>
      {spark && <Sparkline data={spark} dark={dark} />}
    </button>
  );
}
export function Card({ title, right, children, body = true, className = '' }: { title?: ReactNode; right?: ReactNode; children: ReactNode; body?: boolean; className?: string }) {
  return (
    <div className={`card ${className}`}>
      {title && <div className="card-h"><h3>{title}</h3>{right && <div className="r">{right}</div>}</div>}
      {body ? <div className="card-b">{children}</div> : children}
    </div>
  );
}
export function Seg<T extends string>({ value, options, onChange, disabled }: { value: T; options: [T, string][]; onChange: (v: T) => void; disabled?: boolean }) {
  return (
    <div className="seg" role="radiogroup">
      {options.map(([v, l]) => (
        <button key={v} type="button" role="radio" aria-checked={value === v} disabled={disabled} className={value === v ? 'on' : ''} onClick={() => onChange(v)}>{l}</button>
      ))}
    </div>
  );
}
export function RadioCard({ on, title, sub, onClick, disabled }: { on: boolean; title: ReactNode; sub?: ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" className={`rc ${on ? 'on' : ''} ${disabled ? 'dis' : ''}`} disabled={disabled} onClick={onClick} role="radio" aria-checked={on}>
      <span className="rd" /><span><b>{title}</b>{sub && <small>{sub}</small>}</span>
    </button>
  );
}
export function Empty({ icon, title, children, tone }: { icon: string; title: string; children?: ReactNode; tone?: 'err' | 'warn' }) {
  const style = tone === 'err' ? { background: 'var(--err-bg)', color: 'var(--err)' } : tone === 'warn' ? { background: 'var(--warn-bg)', color: 'var(--warn)' } : undefined;
  return <div className="empty"><div className="ill" style={style}><Icon n={icon} s={34} /></div><h3>{title}</h3>{children}</div>;
}
export function Field({ label, req, children, hint, style }: { label: ReactNode; req?: boolean; children: ReactNode; hint?: ReactNode; style?: React.CSSProperties }) {
  return <div className="f" style={style}><label className={req ? 'req' : ''}>{label}</label>{children}{hint && <div className="hint">{hint}</div>}</div>;
}
