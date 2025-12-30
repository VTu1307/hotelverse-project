import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // ⚠️ DÒNG QUAN TRỌNG NHẤT:
      // Nó bảo Vite: "Thấy dấu @ thì tìm trong thư mục client/src"
      "@": path.resolve(__dirname, "client/src"),
    },
  },
  root: ".", // Đặt root là thư mục hiện tại
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8080',
        changeOrigin: true,
        secure: false,
      },
    },
  },
});