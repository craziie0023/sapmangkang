/** D-02 รายงานสินค้าในสต็อก (snapshot ณ วันที่ปัจจุบัน) */
import { useState } from 'react';
import { Icon } from '../../components/Icon';
import { Alert, Badge, Kpi, PageHeader } from '../../components/ui';
import { exportXlsx } from '../../lib/excel';
import { fi, fmt, r2, TODAY } from '../../lib/format';
import { toast, useApp } from '../../store';

export default function StockReport() {
  const s = useApp();
  const [cat, setCat] = useState('');
  const [st, setSt] = useState('');
  const [low, setLow] = useState(false);
  const canCost = s.role === 'owner'; // เฉพาะเจ้าของเห็นต้นทุน/มูลค่าคงคลัง

  const cats = [...new Set(s.db.products.map((p) => p.cat))];
  const list = s.db.products.filter((p) => (!cat || p.cat === cat) && (!st || p.status === st) && (!low || p.onhand < p.rop));

  const all = s.db.products;
  const totalOnhand = all.reduce((a, p) => a + p.onhand, 0);
  const totalRes = all.reduce((a, p) => a + p.res, 0);
  const totalDmg = all.reduce((a, p) => a + p.dmg, 0);
  const lowN = all.filter((p) => p.onhand < p.rop && p.status === 'ขาย').length;
  const stockValue = all.reduce((a, p) => a + p.onhand * p.cost, 0);

  const sumOnhand = list.reduce((a, p) => a + p.onhand, 0);
  const sumRes = list.reduce((a, p) => a + p.res, 0);
  const sumAvail = list.reduce((a, p) => a + p.avail, 0);
  const sumDmg = list.reduce((a, p) => a + p.dmg, 0);
  const sumValue = list.reduce((a, p) => a + p.onhand * p.cost, 0);

  const onExport = () => {
    const cols = [
      { key: 'id', label: 'รหัส', width: 10 }, { key: 'name', label: 'ชื่อสินค้า', width: 34 },
      { key: 'per', label: 'หน่วยนับ (ต่อแพ็ค)', width: 16 }, { key: 'cat', label: 'หมวดหมู่', width: 22 },
      { key: 'onhand', label: 'คงเหลือ', width: 10 }, { key: 'res', label: 'จองแล้ว', width: 10 },
      { key: 'avail', label: 'พร้อมขาย', width: 10 }, { key: 'dmg', label: 'ชำรุด', width: 9 },
      { key: 'rop', label: 'จุดสั่งซื้อ', width: 11 },
      ...(canCost ? [{ key: 'cost', label: 'ต้นทุน/แพ็ค', width: 13 }, { key: 'value', label: 'มูลค่าคงคลัง', width: 15 }] : []),
      { key: 'status', label: 'สถานะ', width: 12 },
    ];
    const body: Record<string, unknown>[] = list.map((p) => ({
      id: p.id, name: p.name, per: p.per, cat: p.cat, onhand: p.onhand, res: p.res, avail: p.avail,
      dmg: p.dmg, rop: p.rop, cost: p.cost, value: r2(p.onhand * p.cost), status: p.status,
    }));
    body.push({ id: '', name: `รวม ${list.length} รายการ`, per: '', cat: '', onhand: sumOnhand, res: sumRes, avail: sumAvail, dmg: sumDmg, rop: '', cost: '', value: canCost ? r2(sumValue) : '', status: '' });
    exportXlsx('รายงานสินค้าในสต็อก_221169.xlsx', [{
      name: 'สินค้าในสต็อก', cols, rows: body,
      title: 'รายงานสินค้าในสต็อก',
      meta: [`ณ วันที่ ${TODAY} · หน่วย: แพ็ค${canCost ? ' · มูลค่าคงคลัง = ต้นทุน × คงเหลือ' : ' (ไม่แสดงต้นทุน)'}`, 'โรงงานทรัพย์มั่งคั่ง'],
    }]);
    toast('ส่งออก Excel แล้ว: รายงานสินค้าในสต็อก_221169.xlsx');
  };

  return (
    <>
      <PageHeader code="D-02" title="รายงานสินค้าในสต็อก" sub={`ภาพรวมสินค้าคงคลัง ณ วันที่ ${TODAY} · หน่วย: แพ็ค`}
        actions={<>
          <button className="btn" onClick={onExport}><Icon n="download" s={16} />ส่งออก Excel</button>
          <button className="btn" onClick={() => toast('เตรียมพิมพ์รายงานสินค้าในสต็อก')}><Icon n="printer" s={16} />พิมพ์</button>
        </>} />

      {!canCost && <div className="mb12"><Alert k="info">ตำแหน่งของคุณดูรายงานสต็อกได้ แต่ไม่เห็นต้นทุนและมูลค่าคงคลัง</Alert></div>}

      <div className={`grid ${canCost ? 'g5' : 'g4'} mb12`}>
        <Kpi dark label="สินค้าทั้งหมด" icon="box" value={<>{all.length} <small>รายการ</small></>} sub={`สถานะขาย ${all.filter((p) => p.status === 'ขาย').length} รายการ`} />
        <Kpi label="คงเหลือรวม" icon="inbox" value={<>{fi(totalOnhand)} <small>แพ็ค</small></>} sub={`จองแล้ว ${fi(totalRes)} แพ็ค`} />
        <Kpi label="สินค้าใกล้หมด" icon="alert" value={<><span className="red">{lowN}</span> <small>รายการ</small></>} sub="ต่ำกว่าจุดสั่งซื้อ" onClick={() => setLow(true)} />
        <Kpi label="คลังชำรุด" icon="trash" value={<>{fi(totalDmg)} <small>แพ็ค</small></>} sub="รอส่งคืน/ตัดจำหน่าย" />
        {canCost && <Kpi label="มูลค่าคงคลัง" icon="cash" value={fmt(stockValue)} sub="ตามต้นทุน (บาท)" />}
      </div>

      <div className="card">
        <div className="card-b row wrap">
          <div className="f" style={{ width: 220 }}><label>หมวดหมู่</label>
            <select className="in" value={cat} onChange={(e) => setCat(e.target.value)}><option value="">ทุกหมวดหมู่</option>{cats.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div className="f" style={{ width: 160 }}><label>สถานะ</label>
            <select className="in" value={st} onChange={(e) => setSt(e.target.value)}><option value="">ทั้งหมด</option><option>ขาย</option><option>เลิกจำหน่าย</option></select></div>
          <label className="chk" style={{ alignSelf: 'end', height: 36 }}><input type="checkbox" checked={low} onChange={(e) => setLow(e.target.checked)} /> เฉพาะสินค้าใกล้หมด</label>
        </div>
        <div className="tbl-wrap"><table className="t">
          <thead><tr>
            <th>รหัส</th><th>ชื่อสินค้า</th><th>หมวดหมู่</th>
            <th className="num">คงเหลือ</th><th className="num">จองแล้ว</th><th className="num">พร้อมขาย</th><th className="num">ชำรุด</th><th className="num">จุดสั่งซื้อ</th>
            {canCost && <th className="num">ต้นทุน/แพ็ค</th>}{canCost && <th className="num">มูลค่าคงคลัง</th>}<th>สถานะ</th>
          </tr></thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id}>
                <td className="b">{p.id}</td>
                <td>{p.name} {p.onhand < p.rop && <Badge k="b-err">ใกล้หมด</Badge>}<div className="hint">1 แพ็ค = {p.per}</div></td>
                <td>{p.cat}</td>
                <td className={`num ${p.onhand < p.rop ? 'red b' : ''}`}>{p.onhand}</td>
                <td className="num">{p.res}</td><td className="num b">{p.avail}</td><td className="num">{p.dmg}</td><td className="num">{p.rop}</td>
                {canCost && <td className="num">{fmt(p.cost)}</td>}
                {canCost && <td className="num">{fmt(p.onhand * p.cost)}</td>}
                <td><Badge k={p.status === 'ขาย' ? 'b-ok' : 'b-gray'}>{p.status}</Badge></td>
              </tr>
            ))}
            {list.length === 0 && <tr><td colSpan={canCost ? 11 : 9}><div className="empty">ไม่พบสินค้าตามตัวกรอง</div></td></tr>}
          </tbody>
          <tfoot><tr>
            <td className="b" colSpan={3}>รวม {list.length} รายการ</td>
            <td className="num">{fi(sumOnhand)}</td><td className="num">{fi(sumRes)}</td><td className="num">{fi(sumAvail)}</td><td className="num">{fi(sumDmg)}</td><td />
            {canCost && <td />}{canCost && <td className="num">{fmt(sumValue)}</td>}<td />
          </tr></tfoot>
        </table></div>
        <div className="card-b hint">แสดง {list.length} จาก {all.length} รายการ · หน่วย: แพ็ค{canCost ? ' · มูลค่าคงคลังคำนวณจากต้นทุน × คงเหลือ' : ''}</div>
      </div>
    </>
  );
}
