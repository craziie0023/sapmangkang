/** กราฟแบบ SVG (ไม่ใช้ไลบรารี): เส้นแนวโน้มเล็ก, กราฟพื้นที่แบบมี tooltip, กราฟโดนัท */
import { useId, useState } from 'react';
import { fmt } from '../lib/format';

/** เส้นโค้งผ่านทุกจุด (Catmull-Rom → Bezier) */
function smooth(pts: [number, number][]) {
  if (pts.length < 2) return '';
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`;
  }
  return d;
}

export function Sparkline({ data, dark }: { data: number[]; dark?: boolean }) {
  const id = useId().replace(/:/g, '');
  const W = 92, H = 46, mn = Math.min(...data), mx = Math.max(...data);
  const pts = data.map((v, i) => [(i / (data.length - 1)) * W, H - 4 - ((v - mn) / (mx - mn || 1)) * (H - 10)] as [number, number]);
  const line = smooth(pts);
  return (
    <svg className="k-spark" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#F97316" stopOpacity={dark ? 0.55 : 0.35} /><stop offset="1" stopColor="#F97316" stopOpacity="0" />
      </linearGradient></defs>
      <path d={`${line} L${W},${H} L0,${H} Z`} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke={dark ? '#FBBF24' : '#F97316'} strokeWidth={2.2} strokeLinecap="round" />
    </svg>
  );
}

/** กราฟพื้นที่ + จุดและ tooltip ตามตำแหน่งเมาส์ (ข้อมูลรายเดือน) */
export function AreaChart({ labels, data, unit = 'บาท', label, money = true }: { labels: string[]; data: number[]; unit?: string; label: string; money?: boolean }) {
  const id = useId().replace(/:/g, '');
  const [hover, setHover] = useState(data.length - 1);
  const W = 720, H = 250, pl = 46, pr = 14, pt = 18, pb = 30;
  const mx = Math.max(...data);
  const p10 = Math.pow(10, Math.floor(Math.log10(mx)));
  const max = (Math.ceil((mx / p10) * 2) / 2) * p10;
  const x = (i: number) => pl + (i / (data.length - 1)) * (W - pl - pr);
  const y = (v: number) => pt + (1 - v / max) * (H - pt - pb);
  const pts = data.map((v, i) => [x(i), y(v)] as [number, number]);
  const line = smooth(pts);
  const show = (v: number) => (money ? fmt(v) : v.toLocaleString('en-US'));
  const tick = (v: number) => (v >= 1000 ? `${Math.round(v / 100) / 10}k` : String(v));
  const onMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    setHover(Math.max(0, Math.min(data.length - 1, Math.round(((px - pl) / (W - pl - pr)) * (data.length - 1)))));
  };
  return (
    <div style={{ position: 'relative' }}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={label} onMouseMove={onMove} style={{ display: 'block', cursor: 'crosshair' }}>
        <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#FB923C" stopOpacity=".35" /><stop offset="1" stopColor="#FB923C" stopOpacity="0" />
        </linearGradient></defs>
        {[0, 1, 2, 3, 4].map((i) => {
          const v = (max * i) / 4, yy = y(v);
          return <g key={i}><line x1={pl} x2={W - pr} y1={yy} y2={yy} stroke="#EFEFEF" /><text x={pl - 8} y={yy + 4} textAnchor="end" fontSize={11} fill="#8A8A8A">{tick(v)}</text></g>;
        })}
        {labels.map((l, i) => <text key={l} x={x(i)} y={H - 8} textAnchor="middle" fontSize={11} fill={i === hover ? '#111' : '#8A8A8A'} fontWeight={i === hover ? 700 : 400}>{l}</text>)}
        <path d={`${line} L${x(data.length - 1)},${H - pb} L${pl},${H - pb} Z`} fill={`url(#${id})`} />
        <path d={line} fill="none" stroke="#F59E0B" strokeWidth={2.6} strokeLinecap="round" />
        <line x1={pts[hover][0]} x2={pts[hover][0]} y1={pts[hover][1]} y2={H - pb} stroke="#F97316" strokeDasharray="4 4" />
        <circle cx={pts[hover][0]} cy={pts[hover][1]} r={6} fill="#F97316" stroke="#fff" strokeWidth={3} />
        {data.map((v, i) => <title key={i}>{`${labels[i]}: ${show(v)} ${unit}`}</title>)}
      </svg>
      <div className="chart-tip" style={{ left: `${(pts[hover][0] / W) * 100}%`, top: `${(pts[hover][1] / H) * 100}%`, transform: `translate(${hover > data.length * 0.75 ? '-100%' : hover < data.length * 0.25 ? '0' : '-50%'},-130%)` }}>{labels[hover]} · {show(data[hover])} {unit}</div>
    </div>
  );
}

/** กราฟแท่งเปรียบเทียบค่ารายปี (ไฮไลต์ปีที่เลือก) */
export function BarsCompare({ items, highlight, unit = 'บาท' }: { items: { label: string; value: number }[]; highlight?: string; unit?: string }) {
  const W = 720, H = 250, pl = 50, pr = 14, pt = 22, pb = 34;
  const mx = Math.max(...items.map((i) => i.value), 1);
  const p10 = Math.pow(10, Math.floor(Math.log10(mx)));
  const max = (Math.ceil((mx / p10) * 2) / 2) * p10;
  const bw = (W - pl - pr) / Math.max(1, items.length);
  const y = (v: number) => pt + (1 - v / max) * (H - pt - pb);
  const tick = (v: number) => (v >= 1000 ? `${Math.round(v / 100) / 10}k` : String(v));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="กราฟเปรียบเทียบยอดขายรายปี" style={{ display: 'block' }}>
      {[0, 1, 2, 3, 4].map((i) => {
        const v = (max * i) / 4, yy = y(v);
        return <g key={i}><line x1={pl} x2={W - pr} y1={yy} y2={yy} stroke="#EFEFEF" /><text x={pl - 8} y={yy + 4} textAnchor="end" fontSize={11} fill="#8A8A8A">{tick(v)}</text></g>;
      })}
      {items.map((it, i) => {
        const bx = pl + i * bw + bw * 0.22, bwid = bw * 0.56, by = y(it.value), bh = Math.max(0, (H - pb) - by);
        const on = it.label === highlight;
        return (
          <g key={it.label}>
            <rect x={bx} y={by} width={bwid} height={bh} rx={4} fill={on ? '#F97316' : '#FBD9B5'}><title>{`${it.label}: ${fmt(it.value)} ${unit}`}</title></rect>
            <text x={bx + bwid / 2} y={by - 6} textAnchor="middle" fontSize={11} fontWeight={on ? 700 : 400} fill="#111">{fmt(it.value)}</text>
            <text x={bx + bwid / 2} y={H - 10} textAnchor="middle" fontSize={12} fontWeight={on ? 700 : 400} fill={on ? '#111' : '#8A8A8A'}>{it.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

export interface Slice { label: string; value: number; color: string }
/** กราฟโดนัท + ข้อความกลาง + คำอธิบายสีด้านข้าง */
export function Donut({ slices, center, sub, unit }: { slices: Slice[]; center: string; sub: string; unit: string }) {
  const total = slices.reduce((a, s) => a + s.value, 0);
  const R = 70, C = 2 * Math.PI * R;
  let acc = 0;
  return (
    <div className="donut-wrap">
      <svg viewBox="0 0 190 190" width="160" height="160" role="img" aria-label={`${sub}: ${slices.map((s) => `${s.label} ${s.value} ${unit}`).join(', ')}`}>
        <g transform="rotate(-90 95 95)">
          {slices.map((s) => {
            const len = (s.value / total) * C;
            const el = <circle key={s.label} cx={95} cy={95} r={R} fill="none" stroke={s.color} strokeWidth={30} strokeDasharray={`${Math.max(0, len - 2)} ${C}`} strokeDashoffset={-acc}><title>{`${s.label}: ${s.value} ${unit}`}</title></circle>;
            acc += len;
            return el;
          })}
        </g>
        <text x={95} y={95} textAnchor="middle" fontSize={24} fontWeight={800} fill="#111">{center}</text>
        <text x={95} y={115} textAnchor="middle" fontSize={11.5} fill="#737373">{sub}</text>
      </svg>
      <div className="legend-list">
        {slices.map((s) => (
          <div key={s.label}><i style={{ background: s.color }} /><span title={s.label}>{s.label}</span><b className="num">{Math.round((s.value / total) * 100)}%</b></div>
        ))}
      </div>
    </div>
  );
}
