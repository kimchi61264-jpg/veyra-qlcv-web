# Kiến trúc Hệ thống & Quy chuẩn Bảo trì — `qlcv-web` (TaskCore 360)

Tài liệu này mô tả cấu trúc kiến trúc phân lớp (Modular Clean Architecture) giúp hệ thống **QLCV Enterprise** vận hành ổn định, dễ mở rộng và không bị rối mã nguồn ("spaghetti code").

---

## 1. Kiến trúc Backend 4 Lớp + Domain Events (`backend/src/`)

Mỗi module nghiệp vụ (`auth`, `catalog`, `requests`, `planning`, `assignments`, `tracking`, `coordination`, `reports`, `notifications`, `public`) được tổ chức tách biệt theo luồng một chiều:

```text
HTTP Request ──► *.routes.ts (authJwt + rbacGuard + validateBody)
                     │
                     ▼
               *.controller.ts (Đọc req/params, gọi Service, trả JSON chuẩn)
                     │
                     ▼
               *.service.ts (100% Luật nghiệp vụ BR-01..BR-17 & ACID Transaction)
                 │          │
                 ▼          ▼
      *.repository.ts    events/domainEvents.ts
     (Truy vấn Prisma)   (Audit Log, Socket.IO Realtime, Notification/Email)
```

### Quy tắc bất biến ở Backend
1. **Không gọi chéo giữa các Service nghiệp vụ:** Khi cần ghi nhật ký (`AuditLog`), bắn `Socket.IO` hoặc gửi thông báo, Service chỉ gọi qua `backend/src/events/domainEvents.ts`.
2. **Tách lớp truy vấn (`*.repository.ts`):** Các truy vấn Prisma phức tạp (`include`, filter, sort) đặt trong `*.repository.ts` để `*.service.ts` gọn và dễ kiểm thử.
3. **Fallback an toàn khi chạy Local:**
   - Thiếu `CLOUDINARY_*` → `storage.adapter.ts` tự lưu file vào `backend/uploads/` và phục vụ tại `/uploads`.
   - Thiếu `SMTP_*` → `mail.adapter.ts` tự ghi log ra terminal và lưu thông báo vào bảng `thong_bao` (In-App Realtime).

---

## 2. Kiến trúc Frontend Modular + Code Splitting (`frontend/src/`)

Mỗi màn hình trong `frontend/src/modules/<module>/` được chia nhỏ thành các file chuyên trách:

- **`<module>.api.ts`:** Tập trung toàn bộ lời gọi `apiClient` (Axios) và định nghĩa kiểu trả về, tuyệt đối không gọi trực tiếp `axios` rải rác trong JSX.
- **`components/`:** Tách nhỏ các Modal, Form, Bảng, Gantt, Kanban thành từng component độc lập.
- **`<Module>Page.tsx`:** Chỉ giữ vai trò lắp ghép layout, state màn hình và gắn sự kiện.
- **Code Splitting (`App.tsx`):** Toàn bộ 9 màn hình được nạp bằng `React.lazy` + `Suspense`, giúp mỗi màn hình là một chunk riêng (~11–30 kB), không có bundle vượt 500 kB.

---

## 3. Luồng Dữ liệu Liên hoàn (End-to-End Lifecycle)

```text
[1. Public Portal /portal] ──► Tạo Phiếu YC-... (không cần đăng nhập)
        │
        ▼
[2. Tiếp nhận /requests] ────► Quản lý thẩm định + "Tạo Công việc ngay"
        │
        ▼
[3. Kế hoạch /planning] ─────► Chia Subtask/Milestone + Phụ thuộc FS (DFS) + Gantt
        │
        ▼
[4. Giao việc /assignments] ─► RACI + Kiểm tra Tải & Trùng lịch + Thông báo
        │
        ▼
[5. Thực thi /workspace] ────► Nhận việc 3 chạm -> Cập nhật % -> Thảo luận -> Duyệt
        │
        ▼
[6. Điều phối /coordination] ► Quét trễ hạn SLA + Gia hạn / Đổi người / Lưu vết
        │
        ▼
[7. Dashboard KPI /] ────────► Tổng hợp tức thời (Socket.IO) + Xuất CSV Excel
```

---

## 4. Lệnh Kiểm tra Chất lượng Chuẩn trước khi Triển khai

Tại thư mục `qlcv-web/`:
- `npm run typecheck` — Kiểm tra TypeScript Strict (`noEmit`, cấm `any`).
- `npm run lint` — Kiểm tra ESLint toàn bộ Backend & Frontend.
- `npm test` — Chạy toàn bộ bộ test Vitest + Supertest (gồm cả `e2e_workflow.test.ts`).
- `npm run build` — Build sản phẩm Backend (`tsc`) & Frontend (`vite build`).
