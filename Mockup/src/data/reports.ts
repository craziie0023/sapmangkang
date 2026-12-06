/**
 * ข้อมูลตัวอย่างสำหรับหน้ารายงาน (D-01…D-03)
 * - รายงานการขายรายเดือน/ปี
 * - รายงานสินค้าในสต็อก (ใช้ข้อมูลสินค้าปัจจุบันจาก seed โดยตรง)
 * - รายงานความเคลื่อนไหวสต็อก (Stock movement) รายเดือน
 * เมื่อมีหลังบ้านจริง ข้อมูลชุดนี้จะมาจาก View/รายงานในฐานข้อมูล (PostgreSQL)
 */

/** เดือนตามปฏิทิน (ใช้ร่วมกันในหน้ารายงาน) */
export const MONTH12 = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];

export interface MonthRow { m: number; sales: number; orders: number }
/** ยอดขายรายเดือนแยกตามปี (พ.ศ.) — หน่วยยอดขาย: บาท (ไม่รวม VAT) */
export const SALES_BY_YEAR: Record<string, MonthRow[]> = {
  '2569': [
    { m: 0, sales: 35400, orders: 88 }, { m: 1, sales: 41800, orders: 104 }, { m: 2, sales: 39600, orders: 99 },
    { m: 3, sales: 44100, orders: 110 }, { m: 4, sales: 47900, orders: 121 }, { m: 5, sales: 32500, orders: 82 },
    { m: 6, sales: 36800, orders: 93 }, { m: 7, sales: 42300, orders: 106 }, { m: 8, sales: 40700, orders: 101 },
    { m: 9, sales: 44450, orders: 112 }, { m: 10, sales: 48265, orders: 121 }, { m: 11, sales: 0, orders: 0 },
  ],
  '2568': [
    { m: 0, sales: 31200, orders: 79 }, { m: 1, sales: 36500, orders: 90 }, { m: 2, sales: 37900, orders: 95 },
    { m: 3, sales: 39800, orders: 101 }, { m: 4, sales: 41200, orders: 106 }, { m: 5, sales: 33900, orders: 86 },
    { m: 6, sales: 34100, orders: 88 }, { m: 7, sales: 38800, orders: 97 }, { m: 8, sales: 39900, orders: 99 },
    { m: 9, sales: 41600, orders: 104 }, { m: 10, sales: 42100, orders: 108 }, { m: 11, sales: 38200, orders: 96 },
  ],
};
/** ปีที่เลือกได้ในรายงาน (ปีปัจจุบันของระบบคือ 2569 · เดือน ธ.ค. ยังไม่สิ้นงวด) */
export const REPORT_YEARS = ['2569', '2568'];

export type MoveType = 'รับเข้า' | 'จ่ายออก' | 'ส่งคืน' | 'ปรับปรุง' | 'ชำรุด';
export interface StockMove { date: string; doc: string; pid: string; type: MoveType; qty: number }

/** ยอดยกมาต้นเดือน (แพ็ค) ต่อสินค้า แยกตามเดือน 'พ.ศ.-เดือน' */
export const STOCK_OPENING: Record<string, Record<string, number>> = {
  '2569-11': { 'P-001': 2, 'P-002': 60, 'P-003': 28, 'P-004': 27, 'P-005': 14, 'P-006': 12 },
  '2569-10': { 'P-001': 6, 'P-002': 52, 'P-003': 20, 'P-004': 30, 'P-005': 18, 'P-006': 9 },
};

/** รายการเคลื่อนไหวสต็อก แยกตามเดือน · qty: + รับเข้า / − จ่ายออก,ชำรุด */
export const STOCK_MOVES: Record<string, StockMove[]> = {
  '2569-11': [
    { date: '2 พ.ย. 2569', doc: 'GR-256911-0001', pid: 'P-002', type: 'รับเข้า', qty: 10 },
    { date: '3 พ.ย. 2569', doc: 'GR-256911-0002', pid: 'P-003', type: 'รับเข้า', qty: 12 },
    { date: '5 พ.ย. 2569', doc: 'DN-256911-0003', pid: 'P-002', type: 'จ่ายออก', qty: -5 },
    { date: '6 พ.ย. 2569', doc: 'DN-256911-0001', pid: 'P-001', type: 'จ่ายออก', qty: -8 },
    { date: '8 พ.ย. 2569', doc: 'GR-256911-0003', pid: 'P-006', type: 'รับเข้า', qty: 6 },
    { date: '12 พ.ย. 2569', doc: 'DN-256911-0004', pid: 'P-003', type: 'จ่ายออก', qty: -2 },
    { date: '12 พ.ย. 2569', doc: 'ADJ-256911-0001', pid: 'P-005', type: 'ปรับปรุง', qty: -6 },
    { date: '18 พ.ย. 2569', doc: 'DN-256911-0005', pid: 'P-004', type: 'จ่ายออก', qty: -2 },
    { date: '19 พ.ย. 2569', doc: 'CL-256911-0001', pid: 'P-003', type: 'ชำรุด', qty: -1 },
    { date: '20 พ.ย. 2569', doc: 'GR-256911-0004', pid: 'P-004', type: 'รับเข้า', qty: 12 },
  ],
  '2569-10': [
    { date: '3 ต.ค. 2569', doc: 'GR-256910-0001', pid: 'P-003', type: 'รับเข้า', qty: 14 },
    { date: '7 ต.ค. 2569', doc: 'DN-256910-0010', pid: 'P-001', type: 'จ่ายออก', qty: -4 },
    { date: '11 ต.ค. 2569', doc: 'GR-256910-0002', pid: 'P-002', type: 'รับเข้า', qty: 12 },
    { date: '15 ต.ค. 2569', doc: 'DN-256910-0012', pid: 'P-002', type: 'จ่ายออก', qty: -4 },
    { date: '22 ต.ค. 2569', doc: 'DN-256910-0015', pid: 'P-004', type: 'จ่ายออก', qty: -3 },
    { date: '26 ต.ค. 2569', doc: 'ADJ-256910-0001', pid: 'P-005', type: 'ปรับปรุง', qty: 2 },
    { date: '28 ต.ค. 2569', doc: 'GR-256910-0003', pid: 'P-006', type: 'รับเข้า', qty: 5 },
  ],
};

/** คีย์เดือนที่มีข้อมูลเคลื่อนไหว (ใหม่สุดก่อน) + ป้ายชื่อเดือนสำหรับ dropdown */
export const MOVE_MONTHS: { key: string; label: string }[] = [
  { key: '2569-11', label: 'พฤศจิกายน 2569' },
  { key: '2569-10', label: 'ตุลาคม 2569' },
];
