<div align="center">
<img width="1200" height="475" alt="EcoSmart Classroom Banner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />

# 🏫 EcoSmart Classroom

**Bảng điều khiển IOC (Intelligent Operations Center) cho phòng học thông minh**
Giám sát thiết bị điện IoT theo thời gian thực qua MQTT — điều khiển, kịch bản tự động, báo cáo và cảnh báo an toàn.

</div>

---

## 📋 Mục lục

- [Tính năng](#-tính-năng)
- [Công nghệ sử dụng](#-công-nghệ-sử-dụng)
- [Chạy thử local](#-chạy-thử-local)
- [Deploy production (VPS + Nginx + PM2)](#-deploy-production-vps--nginx--pm2)
- [Biến môi trường](#-biến-môi-trường)
- [Cấu trúc thư mục](#-cấu-trúc-thư-mục)

---

## ✨ Tính năng

- **Giám sát thời gian thực** qua MQTT: điện áp, dòng điện, công suất, nhiệt độ, độ ẩm cho từng phòng học
- **Điều khiển thiết bị** từ xa: đóng/cắt Aptomat (CB), khóa cửa, cảm biến khói/báo cháy
- **7 kịch bản tự động hoá** (Scenarios) cho các tình huống vận hành khác nhau
- **Báo cáo & thống kê** năng lượng tiêu thụ, xuất PDF
- **API Gateway** có thể cấu hình mapping tín hiệu MQTT ↔ REST tuỳ chỉnh
- **Nhật ký hệ thống** (logs) và giám sát lưu lượng dữ liệu (traffic monitor)
- Tích hợp sẵn **Gemini API** (Google AI) cho các tính năng thông minh mở rộng

## 🛠 Công nghệ sử dụng

| Layer | Công nghệ |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, Recharts, Framer Motion |
| Backend | Express, MQTT.js, Node.js |
| Bảo mật | Helmet, express-rate-limit, CORS có kiểm soát origin |
| Triển khai | PM2, Nginx (reverse proxy + SSL) |

## 🚀 Chạy thử local

**Yêu cầu:** Node.js 18+

```bash
git clone <repo-url>
cd ecosmart-classroom
npm install
cp .env.example .env      # điền GEMINI_API_KEY vào file .env
npm run dev
```

App sẽ chạy tại `http://localhost:3000`.

## 🌐 Deploy production (VPS + Nginx + PM2)

**Yêu cầu:** VPS Linux đã cài Node.js 18+, Nginx, và PM2 (`npm install -g pm2`).

1. **Clone code & cài dependencies** (cần cả devDependencies để build):
   ```bash
   git clone <repo-url> ecosmart-classroom
   cd ecosmart-classroom
   npm install
   ```

2. **Tạo file `.env`** từ `.env.example`, điền `GEMINI_API_KEY`, `CORS_ORIGIN` (domain thật của bạn), và các biến khác nếu cần:
   ```bash
   cp .env.example .env
   nano .env
   ```

3. **Tạo thư mục lưu dữ liệu** (nếu dùng `DATA_DIR` để tách dữ liệu khỏi code):
   ```bash
   sudo mkdir -p /var/lib/ecosmart-classroom
   sudo chown $USER:$USER /var/lib/ecosmart-classroom
   ```

4. **Build:**
   ```bash
   npm run build
   ```

5. **Chạy bằng PM2:**
   ```bash
   mkdir -p logs
   pm2 start ecosystem.config.cjs
   pm2 save
   pm2 startup   # để PM2 tự khởi động lại khi reboot server, làm theo hướng dẫn được in ra
   ```

6. **Cấu hình Nginx reverse proxy:** copy `deploy/nginx.conf.example`, sửa `server_name` thành domain của bạn, rồi cài SSL bằng certbot (`sudo certbot --nginx -d yourdomain.com`).

7. **Cập nhật code sau này:**
   ```bash
   git pull
   npm install
   npm run build
   pm2 restart ecosmart-classroom
   ```

**Lệnh PM2 hữu ích:**
```bash
pm2 logs ecosmart-classroom     # xem log realtime
pm2 status                       # xem trạng thái tiến trình
pm2 monit                        # theo dõi CPU/RAM
```

### 🔒 Lưu ý bảo mật khi deploy thật

- Luôn set `CORS_ORIGIN` đúng domain thật, **không để trống**.
- Cân nhắc set `API_KEY` để thêm lớp xác thực cho các endpoint `/api/*` — đặc biệt quan trọng vì có endpoint điều khiển thiết bị vật lý (đóng/cắt CB, khóa cửa).
- App dùng file `db.json` làm database → chỉ chạy **1 instance** (đã cấu hình sẵn trong `ecosystem.config.cjs`), **không bật cluster mode** vì sẽ gây xung đột khi ghi file đồng thời.
- Backup định kỳ file `db.json` (hoặc thư mục `DATA_DIR`) vì đây là toàn bộ dữ liệu ứng dụng.
- Không commit file `.env` hoặc `db.json` lên Git — đã được liệt kê trong `.gitignore`.

## ⚙️ Biến môi trường

| Biến | Bắt buộc | Mặc định | Mô tả |
|---|---|---|---|
| `GEMINI_API_KEY` | Có | — | API key cho Gemini AI |
| `NODE_ENV` | Khuyến nghị | `development` | Đặt `production` khi deploy thật |
| `PORT` | Không | `3000` | Cổng Node.js lắng nghe |
| `DATA_DIR` | Không | thư mục hiện tại | Nơi lưu `db.json` |
| `CORS_ORIGIN` | Khuyến nghị khi deploy | *(mở toàn bộ)* | Domain được phép gọi API, phân tách bằng dấu phẩy |
| `API_KEY` | Không | *(tắt)* | Nếu set, mọi request `/api/*` cần header `X-API-Key` |
| `RATE_LIMIT_MAX` | Không | `120` | Số request tối đa/phút/IP tới `/api/*` |

Xem chi tiết và ví dụ trong [`.env.example`](.env.example).

## 📁 Cấu trúc thư mục

```
├── src/
│   ├── components/       # Các thành phần giao diện (Dashboard, MqttGateway, Reports...)
│   ├── App.tsx
│   ├── types.ts
│   └── main.tsx
├── deploy/
│   └── nginx.conf.example   # Mẫu cấu hình Nginx reverse proxy
├── server.ts                # Express server + MQTT gateway + REST API
├── ecosystem.config.cjs     # Cấu hình PM2
├── vite.config.ts
└── .env.example
```

---

<div align="center">
<sub>Được xây dựng ban đầu trên <a href="https://ai.studio">Google AI Studio</a>.</sub>
</div>
