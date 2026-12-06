import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' + HashRouter → ไฟล์ใน dist/ เปิดได้ทุกที่ (ไม่ต้องตั้งค่าเซิร์ฟเวอร์)
export default defineConfig({
  plugins: [react()],
  base: './',
  server: { port: 5173 },
});
