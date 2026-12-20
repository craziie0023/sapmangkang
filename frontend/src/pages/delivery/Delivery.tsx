/** B-10 งานจัดส่ง (ฝ่ายจัดส่ง) — รายการที่ฝ่ายคลังออกใบส่งของแล้ว รอยืนยันส่งสำเร็จ */
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ApiError, confirmDelivery, getDeal, hasRole, listDeals,
  type AuthUser, type BizDealDetail,
} from '../../api';
import { Icon } from '../../components/Icon';
import { fmt } from '../../lib/format';

const ACTOR: Record<AuthUser['role'], string> = { owner: 'ผู้บริหาร', sales: 'ฝ่ายขาย', wh: 'ฝ่ายคลัง', driver: 'ฝ่ายจัดส่ง' };

export default function Delivery({ user }: { user: AuthUser }) {
  const nav = useNavigate();
  const [jobs, setJobs] = useState<BizDealDetail[]>([]);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);
  const [flash, setFlash] = useState('');
  const [busy, setBusy] = useState('');                 // เลขดีลที่กำลังยืนยัน
  const canAct = hasRole(user, 'driver');

  const load = () => {
    setLoading(true); setErr('');
    listDeals({ status: 'out_for_delivery' })
      .then((ds) => Promise.all(ds.map((d) => getDeal(d.no))))
      .then((full) => setJobs(full))
      .catch((e) => setErr(e instanceof ApiError ? e.message : 'โหลดงานจัดส่งไม่สำเร็จ'))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const confirm = async (no: string) => {
    setBusy(no); setErr('');
    try {
      await confirmDelivery(no, ACTOR[user.role]);
      setFlash(`ยืนยันส่งของสำเร็จ · ${no} — ส่งต่อให้ฝ่ายขายดำเนินการขั้นต่อไปแล้ว`);
      setJobs((js) => js.filter((j) => j.no !== no));
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'ยืนยันไม่สำเร็จ');
    } finally { setBusy(''); }
  };

  const head = (
    <div className="ph">
      <div>
        <h1><span className="code">B-10</span>งานจัดส่ง</h1>
        <div className="sub">รายการที่ฝ่ายคลังออกใบส่งของแล้ว · ตรวจของแล้วกด "ยืนยันส่งของสำเร็จ" เพื่อให้ฝ่ายขายดำเนินการต่อ</div>
      </div>
      <div className="act"><button className="btn" onClick={load}><Icon n="history" s={16} />รีเฟรช</button></div>
    </div>
  );

  if (loading) return <>{head}<div className="empty">กำลังโหลดข้อมูล…</div></>;

  return (
    <>{head}
      {flash && <div className="mb12"><div className="alert a-ok"><Icon n="check" /><div className="sp">{flash}</div></div></div>}
      {err && <div className="mb12"><div className="alert a-err"><Icon n="alert" /><div className="sp">{err}</div></div></div>}

      <div className="grid g4 mb12">
        <div className="kpi dark">
          <div className="k-ic"><Icon n="truck" s={20} /></div>
          <div className="k-l">งานรอจัดส่ง</div>
          <div className="k-v"><span>{jobs.length}</span> <small>รายการ</small></div>
          <div className="k-s">ออกใบส่งของแล้ว · รอยืนยัน</div>
        </div>
      </div>

      {jobs.length === 0 ? (
        <div className="card"><div className="card-b"><div className="empty">
          <div className="ill"><Icon n="truck" s={28} /></div>ไม่มีงานรอจัดส่งในขณะนี้
        </div></div></div>
      ) : (
        <div className="grid g2">
          {jobs.map((j) => {
            const dos = j.papers.filter((p) => p.doc_type === 'DO');
            const doNo = dos.length ? dos[dos.length - 1].no : null;
            const c = j.customer;
            return (
              <div className="card mb12" key={j.no}>
                <div className="card-h">
                  <h3><Icon n="doc" />{j.no}</h3>
                  <div className="r"><span className="badge s-partial">{j.statusLabel}</span></div>
                </div>
                <div className="card-b">
                  <div className="row between wrap">
                    <div>
                      <b style={{ fontSize: 16 }}>{c?.name ?? j.custName}</b>
                      <div className="hint">{c?.branch}{c?.addr ? ` · ${c.addr}` : ''}</div>
                      <div className="hint">เงื่อนไข: {j.trade_term === 'pay_first'
                        ? 'รับเงินก่อนส่งของ (ส่งถึง = ปิดงาน)'
                        : 'ส่งของก่อนรับเงิน (ส่งถึงแล้วฝ่ายขายออกใบเสร็จ)'}</div>
                    </div>
                    <dl className="kv" style={{ gridTemplateColumns: 'auto auto' }}>
                      <dt>ยอดรวม</dt><dd className="num b">{fmt(j.grand_total)}</dd></dl>
                  </div>

                  <div className="lbl mt12 mb12">สินค้าที่ต้องส่ง</div>
                  <table className="t" style={{ border: '1px solid var(--border)' }}>
                    <thead><tr><th>สินค้า</th><th className="num" style={{ width: 110 }}>จำนวน</th></tr></thead>
                    <tbody>
                      {j.lines.map((l) => (
                        <tr key={l.product_id}><td>{l.name} <span className="hint">({l.product_id})</span></td>
                          <td className="num b">{l.qty} แพ็ค</td></tr>
                      ))}
                    </tbody>
                  </table>

                  <div className="row mt12 wrap" style={{ gap: 8, alignItems: 'center' }}>
                    {doNo && <button className="btn sm" onClick={() => nav(`/biz/paper/${encodeURIComponent(doNo)}`)}>
                      <Icon n="printer" s={14} />ใบส่งของ {doNo}</button>}
                    <span className="sp" />
                    {canAct
                      ? <button className="btn pri" disabled={busy === j.no} onClick={() => confirm(j.no)}>
                          <Icon n="check" s={16} />{busy === j.no ? 'กำลังยืนยัน…' : 'ยืนยันส่งของสำเร็จ'}</button>
                      : <span className="hint">เฉพาะฝ่ายจัดส่งยืนยันได้</span>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
