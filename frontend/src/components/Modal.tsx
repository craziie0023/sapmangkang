/** กรอบหน้าต่าง Modal — ปิดได้ด้วยปุ่ม X, Esc หรือคลิกพื้นหลัง */
import { useEffect, type ReactNode } from 'react';
import { Icon } from './Icon';

export function Modal({ code, title, size = '', onClose, children, footer }: {
  code: string; title: ReactNode; size?: '' | 'sm' | 'lg'; onClose: () => void; children: ReactNode; footer: ReactNode;
}) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="ov" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${size}`} role="dialog" aria-modal="true" aria-label={typeof title === 'string' ? title : code}>
        <div className="m-h"><span className="code">{code}</span><h2>{title}</h2><span className="sp" />
          <button className="icon-btn" aria-label="ปิด" onClick={onClose}><Icon n="x" /></button></div>
        <div className="m-b">{children}</div>
        <div className="m-f">{footer}</div>
      </div>
    </div>
  );
}
