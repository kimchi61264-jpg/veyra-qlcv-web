# QUY CHUẨN KỸ THUẬT DỰ ÁN — HỆ THỐNG QUẢN LÝ CÔNG VIỆC DOANH NGHIỆP (QLCV)

> **Tài liệu này là hiến pháp kỹ thuật bắt buộc.** Mọi thay đổi mã nguồn phải tuân thủ nghiêm ngặt các quy tắc dưới đây để tránh nợ kỹ thuật, lỗ hổng bảo mật và mã rối ("spaghetti code").

---

## 1. NGĂN XẾP CÔNG NGHỆ CỐ ĐỊNH
- **Frontend (`frontend/`):** React 18 + TypeScript (Strict Mode) + Vite + TailwindCSS + TanStack Query + Socket.IO Client.
- **Backend (`backend/`):** Node.js + TypeScript (Strict Mode) + Express + Zod + Prisma ORM (TiDB / chuẩn MySQL) + Socket.IO + Node-Cron.
- **Bộ màu giao diện chuẩn:** Xanh dương (`#1E40AF`), Trắng (`#FFFFFF` / `#F8FAFC`), Đỏ (`#DC2626`), Xanh lá (`#15803D`).

## 2. KIẾN TRÚC PHÂN TẦNG & CẤU TRÚC THƯ MỤC
- **Backend (`backend/src/modules/<ten-module>/`):** Mọi module nghiệp vụ **bắt buộc** tách rõ 5 tệp theo luồng một chiều:
  1. `*.routes.ts`: Chỉ khai báo endpoint + gắn middleware (`authJwt`, `rbacGuard`, `validateSchema`).
  2. `*.schema.ts`: Định nghĩa schema kiểm tra đầu vào bằng **Zod**.
  3. `*.controller.ts`: Nhận `req`, gọi `service`, trả JSON qua helper chuẩn. Không chứa logic nghiệp vụ hay truy vấn DB.
  4. `*.service.ts`: Chứa toàn bộ quy tắc nghiệp vụ (`BR-01..BR-17`) và bọc các thao tác liên bảng trong `prisma.$transaction(...)`.
  5. `*.repository.ts`: Chỉ chứa truy vấn Database qua Prisma ORM.
- **Frontend (`frontend/src/modules/<ten-module>/`):** Component UI không gọi `axios/fetch` trực tiếp; mọi giao tiếp API đi qua `lib/apiClient.ts` và `hooks/` của từng module.

## 3. KỶ LUẬT VIẾT MÃ (CHỐNG CODE MÌ ỐNG)
- **TypeScript Strict:** Bật `"strict": true` ở cả `frontend` và `backend`. **Cấm dùng `any`**; mọi DTO phải có kiểu tường minh.
- **Giới hạn kích thước:** 1 hàm tối đa 40–50 dòng (1 nhiệm vụ duy nhất), 1 tệp tối đa 250–300 dòng.
- **Quy ước đặt tên:**
  - Biến, hàm: `camelCase`
  - Component, Class, Interface, Type: `PascalCase`
  - Hằng số, Enum: `UPPER_SNAKE_CASE`
  - Bảng & cột Database (TiDB / MySQL): `snake_case` tiếng Việt không dấu (`nguoi_dung`, `cong_viec`, `phan_cong`...)

## 4. HỢP ĐỒNG API & XỬ LÝ LỖI TẬP TRUNG
- Mọi API trả về đúng 1 cấu trúc JSON duy nhất:
  - Thành công: `{ "success": true, "data": ..., "meta": { ... } }`
  - Thất bại: `{ "success": false, "error": { "code": "ERROR_CODE", "message": "Thông báo tiếng Việt rõ ràng" } }`
- Mọi lỗi đều đi qua `errorHandler` tập trung; **tuyệt đối không trả stack trace hoặc chi tiết lỗi Database ra client**.

## 5. HÀNG RÀO BẢO MẬT BẮT BUỘC
- **Không hardcode Secret:** Mọi khóa bí mật (`DATABASE_URL`, `JWT_SECRET`, `SMTP_PASS`, `CLOUDINARY_SECRET`) chỉ đọc từ biến môi trường `.env` và kiểm tra hợp lệ khi khởi động (`config/env.ts`).
- **Phân quyền 2 lớp ở Backend:** Mọi API (trừ login/register/refresh) phải đi qua `authJwt` + `rbacGuard` + kiểm tra phạm vi dữ liệu (`Data Scope`: Admin / Giám đốc / Trưởng phòng / Nhân viên / Người yêu cầu).
- **Chống SQLi, XSS & Brute-force:** Chỉ truy vấn qua Prisma ORM tham số hóa; dùng `helmet`, `cors` whitelist, `express-rate-limit`, và lưu `Refresh Token` trong `HttpOnly, Secure, SameSite Cookie`.

## 6. CỔNG KIỂM TRA BẮT BUỘC TRƯỚC KHI HOÀN TẤT BẤT KỲ PHẦN NÀO
Chạy đủ 3 lệnh tại thư mục gốc `qlcv-web/`:
1. `npm run typecheck`
2. `npm run lint`
3. `npm test`
