import {
  CapDoCongViec,
  HinhThucGiao,
  LoaiNgayLich,
  LoaiQuanHePhuThuoc,
  LoaiVanDe,
  MucDoUuTien,
  NguonPhatHien,
  PhamViLich,
  PhanLoaiCongViec,
  PrismaClient,
  TrangThaiCongViec,
  TrangThaiDieuPhoi,
  TrangThaiDuyetTienDo,
  TrangThaiNhanViec,
  TrangThaiTaiKhoan,
  TrangThaiYeuCau,
  VaiTroHeThong,
  VaiTroTrongTask
} from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function seed() {
  console.log('🌱 Đang nạp dữ liệu mẫu chuẩn cho 17 bảng QLCV...');

  const defaultPassHash = await bcrypt.hash('Qlcv@2026', 10);

  // 1. Cấu hình hệ thống (UC07)
  const configs = [
    {
      ma_cau_hinh: 'TEN_DOANH_NGHIEP',
      ten_tham_so: 'Tên doanh nghiệp',
      gia_tri: 'TRUNG TÂM ĐỔI MỚI SÁNG TẠO',
      kieu_du_lieu: 'STRING',
      mo_ta: 'Tên đơn vị hiển thị trên Dashboard và Báo cáo'
    },
    {
      ma_cau_hinh: 'GIO_LAM_CHUAN_NGAY',
      ten_tham_so: 'Giờ làm chuẩn mỗi ngày',
      gia_tri: '8',
      kieu_du_lieu: 'NUMBER',
      mo_ta: 'Số giờ làm việc tiêu chuẩn 1 ngày'
    },
    {
      ma_cau_hinh: 'NGUONG_QUA_TAI_PT',
      ten_tham_so: 'Ngưỡng cảnh báo quá tải (%)',
      gia_tri: '100',
      kieu_du_lieu: 'NUMBER',
      mo_ta: 'Phần trăm tải tối đa trước khi cảnh báo quá tải'
    },
    {
      ma_cau_hinh: 'CANH_BAO_SAP_DEN_HAN_NGAY',
      ten_tham_so: 'Số ngày cảnh báo sắp đến hạn',
      gia_tri: '2',
      kieu_du_lieu: 'NUMBER',
      mo_ta: 'Số ngày nhắc trước Deadline'
    },
    {
      ma_cau_hinh: 'HAN_XAC_NHAN_NHAN_VIEC_GIO',
      ten_tham_so: 'Hạn xác nhận nhận việc (giờ)',
      gia_tri: '24',
      kieu_du_lieu: 'NUMBER',
      mo_ta: 'Thời gian tối đa để nhân sự xác nhận công việc được giao'
    }
  ];

  for (const cfg of configs) {
    await prisma.cauHinhHeThong.upsert({
      where: { ma_cau_hinh: cfg.ma_cau_hinh },
      update: cfg,
      create: cfg
    });
  }

  // 2. Phòng ban (UC06)
  const departments = [
    { ma_phong_ban: 'PB-BGD', ten_phong_ban: 'Ban Giám Đốc', ma_phong_ban_cha: null },
    { ma_phong_ban: 'PB-IT', ten_phong_ban: 'Phòng Công nghệ & Chuyển đổi số', ma_phong_ban_cha: 'PB-BGD' },
    { ma_phong_ban: 'PB-MKT', ten_phong_ban: 'Phòng Truyền thông & Marketing', ma_phong_ban_cha: 'PB-BGD' },
    { ma_phong_ban: 'PB-KD', ten_phong_ban: 'Phòng Kinh doanh & CSKH', ma_phong_ban_cha: 'PB-BGD' }
  ];

  for (const pb of departments) {
    await prisma.phongBan.upsert({
      where: { ma_phong_ban: pb.ma_phong_ban },
      update: pb,
      create: pb
    });
  }

  // 3. Người dùng — Đầy đủ 4 vai trò hệ thống + Người yêu cầu (UC01-UC05b)
  const users = [
    {
      ma_nguoi_dung: 'NV-001',
      ho_ten: 'Nguyễn Quản Trị',
      email: 'admin@qlcv.vn',
      mat_khau_hash: defaultPassHash,
      so_dien_thoai: '0901000001',
      ma_phong_ban: 'PB-BGD',
      nhom_chuyen_mon: 'Quản trị hệ thống',
      chuc_vu: 'Quản trị viên Hệ thống',
      vai_tro_he_thong: VaiTroHeThong.ADMIN,
      gio_lam_chuan_ngay: 8,
      trang_thai: TrangThaiTaiKhoan.HOAT_DONG
    },
    {
      ma_nguoi_dung: 'NV-002',
      ho_ten: 'Lê Bảo Ngọc',
      email: 'giamdoc@qlcv.vn',
      mat_khau_hash: defaultPassHash,
      so_dien_thoai: '0901000002',
      ma_phong_ban: 'PB-BGD',
      nhom_chuyen_mon: 'Điều hành chiến lược',
      chuc_vu: 'Giám đốc Điều hành',
      vai_tro_he_thong: VaiTroHeThong.GIAM_DOC,
      gio_lam_chuan_ngay: 8,
      trang_thai: TrangThaiTaiKhoan.HOAT_DONG
    },
    {
      ma_nguoi_dung: 'NV-003',
      ho_ten: 'Trần Minh Quân',
      email: 'truongphong.it@qlcv.vn',
      mat_khau_hash: defaultPassHash,
      so_dien_thoai: '0901000003',
      ma_phong_ban: 'PB-IT',
      nhom_chuyen_mon: 'Quản trị Dự án IT',
      chuc_vu: 'Trưởng phòng Công nghệ',
      vai_tro_he_thong: VaiTroHeThong.TRUONG_PHONG,
      gio_lam_chuan_ngay: 8,
      trang_thai: TrangThaiTaiKhoan.HOAT_DONG
    },
    {
      ma_nguoi_dung: 'NV-004',
      ho_ten: 'Lê Hoàng Nam',
      email: 'nam.lh@qlcv.vn',
      mat_khau_hash: defaultPassHash,
      so_dien_thoai: '0901000004',
      ma_phong_ban: 'PB-IT',
      nhom_chuyen_mon: 'Backend & Database',
      chuc_vu: 'Chuyên viên Lập trình',
      vai_tro_he_thong: VaiTroHeThong.NHAN_VIEN,
      gio_lam_chuan_ngay: 8,
      trang_thai: TrangThaiTaiKhoan.HOAT_DONG
    },
    {
      ma_nguoi_dung: 'NV-005',
      ho_ten: 'Phạm Thu Hà',
      email: 'ha.pt@qlcv.vn',
      mat_khau_hash: defaultPassHash,
      so_dien_thoai: '0901000005',
      ma_phong_ban: 'PB-IT',
      nhom_chuyen_mon: 'BA & Kiểm thử QA',
      chuc_vu: 'Chuyên viên Kiểm thử QA',
      vai_tro_he_thong: VaiTroHeThong.NHAN_VIEN,
      gio_lam_chuan_ngay: 8,
      trang_thai: TrangThaiTaiKhoan.HOAT_DONG
    },
    {
      ma_nguoi_dung: 'NV-006',
      ho_ten: 'Ngô Thanh Tâm',
      email: 'yeucau@qlcv.vn',
      mat_khau_hash: defaultPassHash,
      so_dien_thoai: '0901000006',
      ma_phong_ban: 'PB-KD',
      nhom_chuyen_mon: 'Tiếp nhận Khách hàng',
      chuc_vu: 'Đại diện Yêu cầu / CSKH',
      vai_tro_he_thong: VaiTroHeThong.NGUOI_YEU_CAU,
      gio_lam_chuan_ngay: 8,
      trang_thai: TrangThaiTaiKhoan.HOAT_DONG
    }
  ];

  for (const u of users) {
    await prisma.nguoiDung.upsert({
      where: { ma_nguoi_dung: u.ma_nguoi_dung },
      update: u,
      create: u
    });
  }

  // 4. Nhóm & Loại công việc (UC06)
  const workGroups = [
    { ma_nhom: 'NCV-IT', ten_nhom: 'Công nghệ & Phần mềm', mo_ta: 'Phân tích, lập trình, kiểm thử, vận hành' },
    { ma_nhom: 'NCV-MKT', ten_nhom: 'Marketing & Truyền thông', mo_ta: 'Thiết kế ấn phẩm, tổ chức sự kiện' },
    { ma_nhom: 'NCV-OPS', ten_nhom: 'Vận hành & Báo cáo', mo_ta: 'Tổng hợp báo cáo định kỳ, hành chính' }
  ];

  for (const g of workGroups) {
    await prisma.nhomCongViec.upsert({
      where: { ma_nhom: g.ma_nhom },
      update: g,
      create: g
    });
  }

  const workTypes = [
    {
      ma_loai: 'LCV-001',
      ma_nhom: 'NCV-IT',
      ten_loai: 'Phân tích & Thiết kế hệ thống',
      tinh_chat_mac_dinh: PhanLoaiCongViec.DU_AN,
      dinh_muc_gio_chuan: 16,
      uu_tien_mac_dinh: MucDoUuTien.CAO
    },
    {
      ma_loai: 'LCV-002',
      ma_nhom: 'NCV-IT',
      ten_loai: 'Lập trình & Tích hợp tính năng',
      tinh_chat_mac_dinh: PhanLoaiCongViec.DU_AN,
      dinh_muc_gio_chuan: 24,
      uu_tien_mac_dinh: MucDoUuTien.CAO
    },
    {
      ma_loai: 'LCV-003',
      ma_nhom: 'NCV-IT',
      ten_loai: 'Xử lý sự cố khẩn cấp (Bug/SLA)',
      tinh_chat_mac_dinh: PhanLoaiCongViec.DOT_XUAT,
      dinh_muc_gio_chuan: 8,
      uu_tien_mac_dinh: MucDoUuTien.KHAN_CAP
    },
    {
      ma_loai: 'LCV-004',
      ma_nhom: 'NCV-OPS',
      ten_loai: 'Báo cáo định kỳ & Tổng hợp số liệu',
      tinh_chat_mac_dinh: PhanLoaiCongViec.THUONG_XUYEN,
      dinh_muc_gio_chuan: 6,
      uu_tien_mac_dinh: MucDoUuTien.TRUNG_BINH
    }
  ];

  for (const wt of workTypes) {
    await prisma.loaiCongViec.upsert({
      where: { ma_loai: wt.ma_loai },
      update: wt,
      create: wt
    });
  }

  // 5. Lịch làm việc & Ngày nghỉ (UC08, UC-02.1)
  const schedules = [
    {
      ma_lich: 'LICH-001',
      pham_vi: PhamViLich.TOAN_CONG_TY,
      ma_nguoi_dung: null,
      loai_ngay: LoaiNgayLich.NGHI_LE,
      tu_ngay: new Date('2027-01-01'),
      den_ngay: new Date('2027-01-01'),
      gio_dieu_chinh_ngay: 0,
      ghi_chu: 'Nghỉ Tết Dương lịch 2027'
    },
    {
      ma_lich: 'LICH-002',
      pham_vi: PhamViLich.CA_NHAN,
      ma_nguoi_dung: 'NV-004',
      loai_ngay: LoaiNgayLich.NGHI_PHEP,
      tu_ngay: new Date('2026-12-21'),
      den_ngay: new Date('2026-12-22'),
      gio_dieu_chinh_ngay: -8,
      ghi_chu: 'Nghỉ phép năm 2 ngày'
    },
    {
      ma_lich: 'LICH-003',
      pham_vi: PhamViLich.CA_NHAN,
      ma_nguoi_dung: 'NV-005',
      loai_ngay: LoaiNgayLich.TANG_CA,
      tu_ngay: new Date('2026-12-18'),
      den_ngay: new Date('2026-12-18'),
      gio_dieu_chinh_ngay: 2,
      ghi_chu: 'Tăng ca kiểm thử UAT'
    }
  ];

  for (const sc of schedules) {
    await prisma.lichLamViecNgayNghi.upsert({
      where: { ma_lich: sc.ma_lich },
      update: sc,
      create: sc
    });
  }

  // 6. Phiếu yêu cầu công việc (UC-01)
  await prisma.yeuCauCongViec.upsert({
    where: { ma_yeu_cau: 'YC-0001' },
    update: {},
    create: {
      ma_yeu_cau: 'YC-0001',
      nguon_yeu_cau: 'Ban Giám Đốc',
      ma_nguoi_yeu_cau: 'NV-002',
      tieu_de: 'Xây dựng Cổng Web Quản lý Công việc Doanh nghiệp',
      noi_dung: 'Số hóa toàn bộ quy trình giao việc, nhận việc, theo dõi Gantt/Kanban và cảnh báo quá tải thay thế Zalo/Excel.',
      ma_loai: 'LCV-001',
      phan_loai: PhanLoaiCongViec.DU_AN,
      muc_do_uu_tien: MucDoUuTien.KHAN_CAP,
      deadline_mong_muon: new Date('2026-12-30'),
      trang_thai: TrangThaiYeuCau.DANG_TRIEN_KHAI,
      ma_nguoi_tham_dinh: 'NV-003',
      phan_hoi_tham_dinh: 'Đã phê duyệt khởi tạo dự án DA-001'
    }
  });

  await prisma.yeuCauCongViec.upsert({
    where: { ma_yeu_cau: 'YC-0002' },
    update: {},
    create: {
      ma_yeu_cau: 'YC-0002',
      nguon_yeu_cau: 'Khách hàng',
      ma_nguoi_yeu_cau: 'NV-006',
      tieu_de: 'Bổ sung xuất báo cáo PDF tổng kết tháng theo phòng ban',
      noi_dung: 'Khách hàng đề xuất xuất nhanh PDF báo cáo hiệu suất theo từng phòng ban.',
      ma_loai: 'LCV-004',
      phan_loai: PhanLoaiCongViec.DOT_XUAT,
      muc_do_uu_tien: MucDoUuTien.CAO,
      deadline_mong_muon: new Date('2026-12-28'),
      trang_thai: TrangThaiYeuCau.CHO_TIEP_NHAN
    }
  });

  // 7. Dự án & Công việc WBS (Task cha, Subtask, Milestone, Phụ thuộc FS)
  await prisma.duAn.upsert({
    where: { ma_du_an: 'DA-001' },
    update: {},
    create: {
      ma_du_an: 'DA-001',
      ten_du_an: 'Dự án Web App Quản lý Công việc Doanh nghiệp',
      mo_ta: 'Triển khai hệ thống QLCV chuẩn Production với React + Node.js + PostgreSQL',
      ma_quan_ly: 'NV-003',
      ngay_bat_dau: new Date('2026-12-10'),
      ngay_ket_thuc: new Date('2026-12-30'),
      danh_sach_giai_doan: 'GD1: Thiết kế CSDL -> GD2: Phát triển API & UI -> GD3: Kiểm thử & Golive',
      trang_thai: 'DANG_TRIEN_KHAI',
      tien_do_phan_tram: 45
    }
  });

  const tasks = [
    {
      ma_cong_viec: 'CV-0001',
      ma_yeu_cau: 'YC-0001',
      ma_du_an: 'DA-001',
      giai_doan: 'GD1: Thiết kế CSDL',
      cap_do: CapDoCongViec.TASK,
      ma_cong_viec_cha: null,
      thu_tu_hien_thi: 1,
      ten_cong_viec: 'Thiết kế Database 17 bảng & Prisma Migration',
      mo_ta: 'Hoàn thiện schema.prisma, đánh Index và nạp dữ liệu mẫu',
      ma_loai: 'LCV-001',
      phan_loai: PhanLoaiCongViec.DU_AN,
      muc_do_uu_tien: MucDoUuTien.CAO,
      ngay_bat_dau_kh: new Date('2026-12-10'),
      duration_ngay: 3,
      ngay_ket_thuc_kh: new Date('2026-12-14'),
      deadline: new Date('2026-12-15'),
      gio_du_kien_kh: 16,
      ngay_bat_dau_tt: new Date('2026-12-10'),
      ngay_hoan_thanh_tt: new Date('2026-12-14'),
      tong_gio_thuc_te: 15,
      phan_tram_hoan_thanh: 100,
      trang_thai: TrangThaiCongViec.HOAN_THANH,
      ket_qua_nghiem_thu: 'DAT',
      ma_nguoi_tao: 'NV-003'
    },
    {
      ma_cong_viec: 'CV-0002',
      ma_yeu_cau: 'YC-0001',
      ma_du_an: 'DA-001',
      giai_doan: 'GD2: Phát triển API & UI',
      cap_do: CapDoCongViec.TASK,
      ma_cong_viec_cha: null,
      thu_tu_hien_thi: 2,
      ten_cong_viec: 'Xây dựng Backend API & Giao diện Nghiệp vụ',
      mo_ta: 'Phát triển các module Auth, Yêu cầu, WBS, Giao việc RACI',
      ma_loai: 'LCV-002',
      phan_loai: PhanLoaiCongViec.DU_AN,
      muc_do_uu_tien: MucDoUuTien.KHAN_CAP,
      ngay_bat_dau_kh: new Date('2026-12-15'),
      duration_ngay: 7,
      ngay_ket_thuc_kh: new Date('2026-12-23'),
      deadline: new Date('2026-12-24'),
      gio_du_kien_kh: 48,
      ngay_bat_dau_tt: new Date('2026-12-15'),
      tong_gio_thuc_te: 18,
      phan_tram_hoan_thanh: 40,
      trang_thai: TrangThaiCongViec.DANG_THUC_HIEN,
      ma_nguoi_tao: 'NV-003'
    },
    {
      ma_cong_viec: 'CV-0003',
      ma_yeu_cau: 'YC-0001',
      ma_du_an: 'DA-001',
      giai_doan: 'GD2: Phát triển API & UI',
      cap_do: CapDoCongViec.SUBTASK,
      ma_cong_viec_cha: 'CV-0002',
      thu_tu_hien_thi: 3,
      ten_cong_viec: 'Lập trình Module Auth JWT & Phân quyền RBAC',
      mo_ta: 'Đăng nhập Bcrypt, cấp Access/Refresh Cookie và rbacGuard',
      ma_loai: 'LCV-002',
      phan_loai: PhanLoaiCongViec.DU_AN,
      muc_do_uu_tien: MucDoUuTien.CAO,
      ngay_bat_dau_kh: new Date('2026-12-15'),
      duration_ngay: 3,
      ngay_ket_thuc_kh: new Date('2026-12-17'),
      deadline: new Date('2026-12-18'),
      gio_du_kien_kh: 24,
      ngay_bat_dau_tt: new Date('2026-12-15'),
      tong_gio_thuc_te: 18,
      phan_tram_hoan_thanh: 80,
      trang_thai: TrangThaiCongViec.DANG_THUC_HIEN,
      ma_nguoi_tao: 'NV-003'
    },
    {
      ma_cong_viec: 'CV-0004',
      ma_yeu_cau: 'YC-0001',
      ma_du_an: 'DA-001',
      giai_doan: 'GD3: Kiểm thử & Golive',
      cap_do: CapDoCongViec.MILESTONE,
      ma_cong_viec_cha: null,
      thu_tu_hien_thi: 4,
      ten_cong_viec: 'MỐC GOLIVE: Bàn giao Hệ thống Web App chính thức',
      mo_ta: 'Nghiệm thu toàn bộ 17 quy tắc nghiệp vụ và đưa lên Vercel/Render',
      ma_loai: 'LCV-001',
      phan_loai: PhanLoaiCongViec.DU_AN,
      muc_do_uu_tien: MucDoUuTien.KHAN_CAP,
      ngay_bat_dau_kh: new Date('2026-12-30'),
      duration_ngay: 1,
      ngay_ket_thuc_kh: new Date('2026-12-30'),
      deadline: new Date('2026-12-30'),
      gio_du_kien_kh: 4,
      phan_tram_hoan_thanh: 0,
      trang_thai: TrangThaiCongViec.MOI_TAO,
      ma_nguoi_tao: 'NV-003'
    }
  ];

  for (const t of tasks) {
    await prisma.congViec.upsert({
      where: { ma_cong_viec: t.ma_cong_viec },
      update: t,
      create: t
    });
  }

  // Phụ thuộc FS: CV-0001 xong mới làm CV-0002
  await prisma.phuThuocCongViec.upsert({
    where: { ma_quan_he: 'QH-0001' },
    update: {},
    create: {
      ma_quan_he: 'QH-0001',
      ma_cong_viec_truoc: 'CV-0001',
      ma_cong_viec_sau: 'CV-0002',
      loai_quan_he: LoaiQuanHePhuThuoc.FS
    }
  });

  // 8. Phân công RACI (UC-03)
  await prisma.phanCong.upsert({
    where: { ma_phan_cong: 'PC-0001' },
    update: {},
    create: {
      ma_phan_cong: 'PC-0001',
      ma_cong_viec: 'CV-0003',
      hinh_thuc_giao: HinhThucGiao.CA_NHAN,
      ma_phong_ban: 'PB-IT',
      ma_nguoi_dung: 'NV-004',
      vai_tro_trong_task: VaiTroTrongTask.PHU_TRACH_CHINH,
      trach_nhiem_cu_the: 'Code toàn bộ module Auth & RBAC Middleware',
      gio_phan_bo: 24,
      tu_ngay: new Date('2026-12-15'),
      den_ngay: new Date('2026-12-18'),
      ma_nguoi_giao: 'NV-003',
      trang_thai_nhan_viec: TrangThaiNhanViec.DA_NHAN_VIEC,
      ngay_xac_nhan: new Date('2026-12-15')
    }
  });

  await prisma.phanCong.upsert({
    where: { ma_phan_cong: 'PC-0002' },
    update: {},
    create: {
      ma_phan_cong: 'PC-0002',
      ma_cong_viec: 'CV-0003',
      hinh_thuc_giao: HinhThucGiao.CA_NHAN,
      ma_phong_ban: 'PB-IT',
      ma_nguoi_dung: 'NV-005',
      vai_tro_trong_task: VaiTroTrongTask.KIEM_DUYET,
      trach_nhiem_cu_the: 'Kiểm thử phân quyền 4 vai trò & xác nhận kết quả',
      gio_phan_bo: 6,
      tu_ngay: new Date('2026-12-17'),
      den_ngay: new Date('2026-12-18'),
      ma_nguoi_giao: 'NV-003',
      trang_thai_nhan_viec: TrangThaiNhanViec.CHO_XAC_NHAN
    }
  });

  // 9. Nhật ký tiến độ (UC-04)
  await prisma.nhatKyTienDo.upsert({
    where: { ma_cap_nhat: 'CN-0001' },
    update: {},
    create: {
      ma_cap_nhat: 'CN-0001',
      ma_cong_viec: 'CV-0003',
      ma_nguoi_cap_nhat: 'NV-004',
      phan_tram_moi: 80,
      so_gio_thuc_te: 18,
      noi_dung_ket_qua: 'Đã hoàn thiện Bcrypt + JWT Access/Refresh Token, đang viết bộ test RBAC',
      de_nghi_nghiem_thu: false,
      trang_thai_duyet: TrangThaiDuyetTienDo.GHI_NHAN
    }
  });

  // 10. Vấn đề điều phối (UC-05)
  await prisma.vanDeDieuPhoi.upsert({
    where: { ma_dieu_phoi: 'DP-0001' },
    update: {},
    create: {
      ma_dieu_phoi: 'DP-0001',
      nguon_phat_hien: NguonPhatHien.TU_DONG,
      ma_cong_viec: 'CV-0002',
      ma_nguoi_lien_quan: 'NV-004',
      loai_van_de: LoaiVanDe.TRUNG_LICH,
      muc_do_anh_huong: 'CAO',
      mo_ta_nguyen_nhan: 'Nhân sự Lê Hoàng Nam có lịch nghỉ phép 21–22/12 trùng thời gian chạy GD2.',
      danh_gia_deadline: 'Có nguy cơ trễ nếu không san sẻ',
      trang_thai: TrangThaiDieuPhoi.MOI_GHI_NHAN
    }
  });

  console.log('✅ Nạp dữ liệu mẫu thành công! Tài khoản test: admin@qlcv.vn / giamdoc@qlcv.vn / truongphong.it@qlcv.vn / nam.lh@qlcv.vn / yeucau@qlcv.vn (Mật khẩu chung: Qlcv@2026)');
}

seed()
  .catch((err) => {
    console.error('❌ Lỗi khi seed dữ liệu:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
