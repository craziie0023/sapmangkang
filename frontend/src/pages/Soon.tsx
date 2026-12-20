/** หน้าชั่วคราวสำหรับเมนูที่ยังไม่ได้พัฒนา */
import { useNavigate } from 'react-router-dom';
import { Icon } from '../components/Icon';

export default function Soon() {
  const nav = useNavigate();
  return (
    <div className="empty" style={{ padding: '64px 20px' }}>
      <div className="ill"><Icon n="clock" s={34} /></div>
      <h3>หน้านี้กำลังพัฒนา</h3>
      <p className="hint">ส่วนนี้ยังไม่ถูกเชื่อมกับ Backend — ตอนนี้หน้าที่ใช้งานได้จริงคือ “สินค้าและสต็อก”</p>
      <button className="btn pri mt12" onClick={() => nav('/products')}>
        <Icon n="box" s={16} />ไปหน้าสินค้าและสต็อก
      </button>
    </div>
  );
}
