// Cấu hình PM2 cho EcoSmart Classroom.
// Chạy: pm2 start ecosystem.config.cjs
// Xem log: pm2 logs ecosmart-classroom
// Lưu ý: cần build trước (npm run build) rồi mới start bằng file này.
module.exports = {
  apps: [
    {
      name: 'ecosmart-classroom',
      script: 'dist/server.cjs',
      instances: 1, // app dùng 1 kết nối MQTT + file db.json dùng chung -> KHÔNG chạy cluster mode nhiều instance
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '300M',
      env: {
        NODE_ENV: 'production',
      },
      // Các biến khác (PORT, DATA_DIR, CORS_ORIGIN, API_KEY, GEMINI_API_KEY...)
      // nên đặt trong file .env cùng thư mục (đã được 'dotenv/config' tự load khi server khởi động).
      time: true,
      out_file: './logs/out.log',
      error_file: './logs/error.log',
      merge_logs: true,
    },
  ],
};
