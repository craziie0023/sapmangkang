/** รูปแบบการแสดงข้อมูลตามข้อ 8.5 */
export const r2 = (n: number) => Math.round((+n + Number.EPSILON) * 100) / 100;
/** จำนวนเงิน: คั่นหลักพัน ทศนิยม 2 ตำแหน่ง เช่น 1,070.00 */
export const fmt = (n: number | undefined) =>
  Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const fi = (n: number) => Number(n || 0).toLocaleString('en-US');
export const pad = (n: number) => String(n).padStart(4, '0');
export const TODAY = '22 พ.ย. 2569';
export const nowT = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};
/** เลขที่เอกสาร: รหัสนำหน้า-ปปดด(พ.ศ.)-ลำดับ 4 หลัก เช่น TX-256911-0001 */
export const docNo = (prefix: string, seq: number) => `${prefix}-256911-${pad(seq)}`;

/** ยอดเงินเป็นตัวอักษรไทย เช่น 1,070.00 → หนึ่งพันเจ็ดสิบบาทถ้วน */
export function bahtText(num: number): string {
  num = r2(num);
  const baht = Math.floor(num);
  const sat = Math.round((num - baht) * 100);
  const D = ['ศูนย์', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า'];
  const PS = ['', 'สิบ', 'ร้อย', 'พัน', 'หมื่น', 'แสน'];
  const read = (n: number): string => {
    if (n === 0) return '';
    if (n >= 1e6) return read(Math.floor(n / 1e6)) + 'ล้าน' + read(n % 1e6);
    const s = String(n);
    let o = '';
    for (let i = 0; i < s.length; i++) {
      const d = +s[i], p = s.length - i - 1;
      if (!d) continue;
      if (p === 1 && d === 1) o += 'สิบ';
      else if (p === 1 && d === 2) o += 'ยี่สิบ';
      else if (p === 0 && d === 1 && s.length > 1) o += 'เอ็ด';
      else o += D[d] + PS[p];
    }
    return o;
  };
  return (baht ? read(baht) : 'ศูนย์') + 'บาท' + (sat ? read(sat) + 'สตางค์' : 'ถ้วน');
}
