# Hướng dẫn Cài đặt & Chạy Hệ thống QLCV Enterprise trên Máy Cá Nhân

## 1. Yêu cầu môi trường
- **Node.js** phiên bản `18+` hoặc `20+`
- **MySQL 8.0+** (có thể dùng Docker Desktop, XAMPP, Laragon, hoặc TiDB Cloud)

## 2. Cách chạy nhanh (Windows)
1. Nếu chưa có MySQL trên máy, mở Terminal tại thư mục `qlcv-web` và chạy:
   ```bash
   docker compose up -d
   ```
   *(Lệnh này tạo sẵn Database `qlcv_db` tại `localhost:3306`, user `root`, mật khẩu `qlcv_root_password`.)*
2. Mở file `backend/.env` (hoặc copy từ `backend/.env.example`) và điền `DATABASE_URL` tương ứng, ví dụ với Docker MySQL ở trên:
   ```env
   DATABASE_URL="mysql://root:qlcv_root_password@localhost:3306/qlcv_db"
   ```
3. Nháy đúp chuột vào file **`CAI_DAT_VA_CHAY.bat`**.
   File sẽ tự động cài thư viện, tạo bảng CSDL, nạp 6 tài khoản mẫu + dữ liệu kiểm thử và mở trình duyệt tại **`http://localhost:5173`**.

## 3. Tài khoản mẫu (Mật khẩu chung: `Qlcv@2026`)
| Vai trò | Email | Quyền hạn |
| :--- | :--- | :--- |
| **ADMIN** | `admin@qlcv.vn` | Toàn quyền quản trị hệ thống, nhân sự, phân quyền, cấu hình |
| **GIAM_DOC** | `giamdoc@qlcv.vn` | Giám đốc điều hành, xem báo cáo toàn công ty |
| **TRUONG_PHONG** | `truongphong.it@qlcv.vn` | Lập kế hoạch WBS, giao việc RACI, điều phối |
| **NHAN_VIEN** | `nam.lh@qlcv.vn` | Nhận việc, cập nhật tiến độ, nộp nghiệm thu |
| **NGUOI_YEU_CAU** | `yeucau@qlcv.vn` | Gửi phiếu yêu cầu và theo dõi trạng thái |

## 4. Ghi chú Đóng gói & Fallback
- **Lưu file đính kèm:** Nếu chưa cấu hình `CLOUDINARY_*`, hệ thống tự động lưu file vào thư mục `backend/uploads/` trên máy cá nhân.
- **Gửi Email:** Nếu chưa cấu hình `SMTP_*`, hệ thống tự động ghi log thông báo ra Terminal và lưu vào bảng `thong_bao` trong CSDL để hiển thị Realtime trên chuông thông báo.
