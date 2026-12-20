/** ส่งออกข้อมูลเป็นไฟล์ .csv (เปิดด้วย Excel ได้ · นำหน้าด้วย BOM UTF-8 เพื่อให้ภาษาไทยไม่เพี้ยน) */
const esc = (v: string | number | null | undefined) => `"${String(v ?? '').replace(/"/g, '""')}"`;

export function downloadCsv(filename: string, headers: string[], rows: (string | number | null | undefined)[][]): void {
  const body = [headers, ...rows].map((r) => r.map(esc).join(',')).join('\r\n');
  const csv = '﻿' + body;                 // BOM UTF-8
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
