/**
 * ตัวช่วยส่งออกรายงานเป็นไฟล์ Excel (.xlsx) จริง ด้วย SheetJS
 * ใช้ร่วมกันทุกหน้ารายงาน (D-01…D-03)
 */
import * as XLSX from 'xlsx';

export interface SheetCol { key: string; label: string; width?: number }
export interface SheetDef {
  name: string;              // ชื่อแท็บชีท (ตัดให้ ≤ 31 ตัวอักษรอัตโนมัติ)
  cols: SheetCol[];
  rows: Record<string, unknown>[];
  title?: string;            // หัวรายงานแถวบนสุด (merge ข้ามคอลัมน์)
  meta?: string[];           // บรรทัดคำอธิบายใต้หัว เช่น ช่วงเวลา/หน่วย
}

/** สร้างและดาวน์โหลดไฟล์ .xlsx (รองรับหลายชีท) */
export function exportXlsx(filename: string, sheets: SheetDef[]) {
  const wb = XLSX.utils.book_new();
  for (const sh of sheets) {
    const head = sh.cols.map((c) => c.label);
    const body = sh.rows.map((r) => sh.cols.map((c) => r[c.key] ?? ''));

    const aoa: unknown[][] = [];
    const titleRows = (sh.title ? 1 : 0) + (sh.meta?.length ?? 0);
    if (sh.title) aoa.push([sh.title]);
    sh.meta?.forEach((m) => aoa.push([m]));
    if (titleRows) aoa.push([]); // เว้นบรรทัด
    aoa.push(head, ...body);

    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws['!cols'] = sh.cols.map((c) => ({ wch: c.width ?? Math.max(10, c.label.length + 2) }));
    // รวมเซลล์หัวเรื่อง/คำอธิบายข้ามทุกคอลัมน์
    const merges: XLSX.Range[] = [];
    let line = 0;
    if (sh.title) merges.push({ s: { r: line, c: 0 }, e: { r: line, c: sh.cols.length - 1 } }), line++;
    sh.meta?.forEach(() => { merges.push({ s: { r: line, c: 0 }, e: { r: line, c: sh.cols.length - 1 } }); line++; });
    if (merges.length) ws['!merges'] = merges;

    XLSX.utils.book_append_sheet(wb, ws, sh.name.slice(0, 31));
  }
  XLSX.writeFile(wb, filename);
}
