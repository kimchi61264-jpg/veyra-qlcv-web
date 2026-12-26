-- CreateTable
CREATE TABLE `phong_ban` (
    `ma_phong_ban` VARCHAR(30) NOT NULL,
    `ten_phong_ban` VARCHAR(150) NOT NULL,
    `ma_phong_ban_cha` VARCHAR(30) NULL,
    `ma_truong_phong` VARCHAR(30) NULL,
    `trang_thai` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,
    `deleted_at` DATETIME(3) NULL,

    INDEX `phong_ban_ma_phong_ban_cha_idx`(`ma_phong_ban_cha`),
    INDEX `phong_ban_deleted_at_idx`(`deleted_at`),
    PRIMARY KEY (`ma_phong_ban`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `nguoi_dung` (
    `ma_nguoi_dung` VARCHAR(30) NOT NULL,
    `ho_ten` VARCHAR(150) NOT NULL,
    `email` VARCHAR(180) NOT NULL,
    `mat_khau_hash` VARCHAR(255) NOT NULL,
    `so_dien_thoai` VARCHAR(25) NULL,
    `ma_phong_ban` VARCHAR(30) NULL,
    `nhom_chuyen_mon` VARCHAR(120) NULL,
    `chuc_vu` VARCHAR(120) NULL,
    `vai_tro_he_thong` ENUM('ADMIN', 'GIAM_DOC', 'TRUONG_PHONG', 'NHAN_VIEN', 'NGUOI_YEU_CAU') NOT NULL DEFAULT 'NHAN_VIEN',
    `gio_lam_chuan_ngay` DOUBLE NOT NULL DEFAULT 8,
    `trang_thai` ENUM('HOAT_DONG', 'KHOA', 'NGHI_VIEC') NOT NULL DEFAULT 'HOAT_DONG',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,
    `deleted_at` DATETIME(3) NULL,

    UNIQUE INDEX `nguoi_dung_email_key`(`email`),
    INDEX `nguoi_dung_ma_phong_ban_idx`(`ma_phong_ban`),
    INDEX `nguoi_dung_vai_tro_he_thong_idx`(`vai_tro_he_thong`),
    INDEX `nguoi_dung_trang_thai_idx`(`trang_thai`),
    INDEX `nguoi_dung_deleted_at_idx`(`deleted_at`),
    PRIMARY KEY (`ma_nguoi_dung`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `phien_dang_nhap` (
    `ma_phien` VARCHAR(50) NOT NULL,
    `ma_nguoi_dung` VARCHAR(30) NOT NULL,
    `refresh_token_hash` VARCHAR(255) NOT NULL,
    `ma_otp_khoi_phuc` VARCHAR(12) NULL,
    `han_otp` DATETIME(3) NULL,
    `thiet_bi` VARCHAR(255) NULL,
    `ip` VARCHAR(64) NULL,
    `han_su_dung` DATETIME(3) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `phien_dang_nhap_ma_nguoi_dung_idx`(`ma_nguoi_dung`),
    INDEX `phien_dang_nhap_han_su_dung_idx`(`han_su_dung`),
    PRIMARY KEY (`ma_phien`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `cau_hinh_he_thong` (
    `ma_cau_hinh` VARCHAR(60) NOT NULL,
    `ten_tham_so` VARCHAR(150) NOT NULL,
    `gia_tri` VARCHAR(500) NOT NULL,
    `kieu_du_lieu` VARCHAR(30) NOT NULL DEFAULT 'STRING',
    `mo_ta` VARCHAR(300) NULL,
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`ma_cau_hinh`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `nhom_cong_viec` (
    `ma_nhom` VARCHAR(30) NOT NULL,
    `ten_nhom` VARCHAR(150) NOT NULL,
    `mo_ta` VARCHAR(300) NULL,
    `trang_thai` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,
    `deleted_at` DATETIME(3) NULL,

    INDEX `nhom_cong_viec_deleted_at_idx`(`deleted_at`),
    PRIMARY KEY (`ma_nhom`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `loai_cong_viec` (
    `ma_loai` VARCHAR(30) NOT NULL,
    `ma_nhom` VARCHAR(30) NOT NULL,
    `ten_loai` VARCHAR(180) NOT NULL,
    `tinh_chat_mac_dinh` ENUM('THUONG_XUYEN', 'DOT_XUAT', 'DU_AN') NOT NULL DEFAULT 'THUONG_XUYEN',
    `dinh_muc_gio_chuan` DOUBLE NOT NULL DEFAULT 8,
    `uu_tien_mac_dinh` ENUM('THAP', 'TRUNG_BINH', 'CAO', 'KHAN_CAP') NOT NULL DEFAULT 'TRUNG_BINH',
    `trang_thai` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,
    `deleted_at` DATETIME(3) NULL,

    INDEX `loai_cong_viec_ma_nhom_idx`(`ma_nhom`),
    INDEX `loai_cong_viec_deleted_at_idx`(`deleted_at`),
    PRIMARY KEY (`ma_loai`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `lich_lam_viec_ngay_nghi` (
    `ma_lich` VARCHAR(30) NOT NULL,
    `pham_vi` ENUM('TOAN_CONG_TY', 'CA_NHAN') NOT NULL DEFAULT 'CA_NHAN',
    `ma_nguoi_dung` VARCHAR(30) NULL,
    `loai_ngay` ENUM('NGHI_LE', 'NGHI_PHEP', 'CONG_TAC', 'TANG_CA') NOT NULL,
    `tu_ngay` DATE NOT NULL,
    `den_ngay` DATE NOT NULL,
    `gio_dieu_chinh_ngay` DOUBLE NOT NULL DEFAULT 0,
    `ghi_chu` VARCHAR(300) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deleted_at` DATETIME(3) NULL,

    INDEX `lich_lam_viec_ngay_nghi_pham_vi_tu_ngay_den_ngay_idx`(`pham_vi`, `tu_ngay`, `den_ngay`),
    INDEX `lich_lam_viec_ngay_nghi_ma_nguoi_dung_tu_ngay_den_ngay_idx`(`ma_nguoi_dung`, `tu_ngay`, `den_ngay`),
    INDEX `lich_lam_viec_ngay_nghi_deleted_at_idx`(`deleted_at`),
    PRIMARY KEY (`ma_lich`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `yeu_cau_cong_viec` (
    `ma_yeu_cau` VARCHAR(30) NOT NULL,
    `nguon_yeu_cau` VARCHAR(80) NOT NULL,
    `ma_nguoi_yeu_cau` VARCHAR(30) NOT NULL,
    `tieu_de` VARCHAR(250) NOT NULL,
    `noi_dung` TEXT NOT NULL,
    `ma_loai` VARCHAR(30) NOT NULL,
    `phan_loai` ENUM('THUONG_XUYEN', 'DOT_XUAT', 'DU_AN') NOT NULL DEFAULT 'THUONG_XUYEN',
    `muc_do_uu_tien` ENUM('THAP', 'TRUNG_BINH', 'CAO', 'KHAN_CAP') NOT NULL DEFAULT 'TRUNG_BINH',
    `deadline_mong_muon` DATE NULL,
    `trang_thai` ENUM('CHO_TIEP_NHAN', 'CAN_BO_SUNG', 'DA_TIEP_NHAN', 'DANG_TRIEN_KHAI', 'HOAN_THANH', 'TU_CHOI') NOT NULL DEFAULT 'CHO_TIEP_NHAN',
    `ma_nguoi_tham_dinh` VARCHAR(30) NULL,
    `phan_hoi_tham_dinh` TEXT NULL,
    `ngay_tao` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,
    `deleted_at` DATETIME(3) NULL,

    INDEX `yeu_cau_cong_viec_ma_nguoi_yeu_cau_idx`(`ma_nguoi_yeu_cau`),
    INDEX `yeu_cau_cong_viec_trang_thai_idx`(`trang_thai`),
    INDEX `yeu_cau_cong_viec_muc_do_uu_tien_idx`(`muc_do_uu_tien`),
    INDEX `yeu_cau_cong_viec_deleted_at_idx`(`deleted_at`),
    PRIMARY KEY (`ma_yeu_cau`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `du_an` (
    `ma_du_an` VARCHAR(30) NOT NULL,
    `ten_du_an` VARCHAR(250) NOT NULL,
    `mo_ta` TEXT NULL,
    `ma_quan_ly` VARCHAR(30) NOT NULL,
    `ngay_bat_dau` DATE NOT NULL,
    `ngay_ket_thuc` DATE NOT NULL,
    `danh_sach_giai_doan` VARCHAR(500) NULL,
    `trang_thai` VARCHAR(40) NOT NULL DEFAULT 'DANG_TRIEN_KHAI',
    `tien_do_phan_tram` DOUBLE NOT NULL DEFAULT 0,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,
    `deleted_at` DATETIME(3) NULL,

    INDEX `du_an_ma_quan_ly_idx`(`ma_quan_ly`),
    INDEX `du_an_trang_thai_idx`(`trang_thai`),
    INDEX `du_an_deleted_at_idx`(`deleted_at`),
    PRIMARY KEY (`ma_du_an`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `cong_viec` (
    `ma_cong_viec` VARCHAR(30) NOT NULL,
    `ma_yeu_cau` VARCHAR(30) NULL,
    `ma_du_an` VARCHAR(30) NULL,
    `giai_doan` VARCHAR(120) NULL,
    `cap_do` ENUM('TASK', 'SUBTASK', 'MILESTONE') NOT NULL DEFAULT 'TASK',
    `ma_cong_viec_cha` VARCHAR(30) NULL,
    `thu_tu_hien_thi` INTEGER NOT NULL DEFAULT 1,
    `ten_cong_viec` VARCHAR(250) NOT NULL,
    `mo_ta` TEXT NULL,
    `ma_loai` VARCHAR(30) NOT NULL,
    `phan_loai` ENUM('THUONG_XUYEN', 'DOT_XUAT', 'DU_AN') NOT NULL DEFAULT 'DU_AN',
    `muc_do_uu_tien` ENUM('THAP', 'TRUNG_BINH', 'CAO', 'KHAN_CAP') NOT NULL DEFAULT 'TRUNG_BINH',
    `ngay_bat_dau_kh` DATE NOT NULL,
    `duration_ngay` INTEGER NOT NULL DEFAULT 1,
    `ngay_ket_thuc_kh` DATE NOT NULL,
    `deadline` DATE NOT NULL,
    `gio_du_kien_kh` DOUBLE NOT NULL DEFAULT 8,
    `ngay_bat_dau_tt` DATE NULL,
    `ngay_hoan_thanh_tt` DATE NULL,
    `tong_gio_thuc_te` DOUBLE NOT NULL DEFAULT 0,
    `phan_tram_hoan_thanh` DOUBLE NOT NULL DEFAULT 0,
    `trang_thai` ENUM('MOI_TAO', 'DA_GIAO', 'DANG_THUC_HIEN', 'CHO_KIEM_DUYET', 'YEU_CAU_LAM_LAI', 'TAM_DUNG', 'HOAN_THANH', 'DA_HUY') NOT NULL DEFAULT 'MOI_TAO',
    `ket_qua_nghiem_thu` VARCHAR(40) NULL,
    `ngay_tao` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `ma_nguoi_tao` VARCHAR(30) NOT NULL,
    `updated_at` DATETIME(3) NOT NULL,
    `deleted_at` DATETIME(3) NULL,

    INDEX `cong_viec_ma_yeu_cau_idx`(`ma_yeu_cau`),
    INDEX `cong_viec_ma_du_an_idx`(`ma_du_an`),
    INDEX `cong_viec_ma_cong_viec_cha_idx`(`ma_cong_viec_cha`),
    INDEX `cong_viec_trang_thai_idx`(`trang_thai`),
    INDEX `cong_viec_deadline_idx`(`deadline`),
    INDEX `cong_viec_deleted_at_idx`(`deleted_at`),
    PRIMARY KEY (`ma_cong_viec`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `phu_thuoc_cong_viec` (
    `ma_quan_he` VARCHAR(30) NOT NULL,
    `ma_cong_viec_truoc` VARCHAR(30) NOT NULL,
    `ma_cong_viec_sau` VARCHAR(30) NOT NULL,
    `loai_quan_he` ENUM('FS', 'SS', 'FF', 'SF') NOT NULL DEFAULT 'FS',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `phu_thuoc_cong_viec_ma_cong_viec_sau_idx`(`ma_cong_viec_sau`),
    UNIQUE INDEX `phu_thuoc_cong_viec_ma_cong_viec_truoc_ma_cong_viec_sau_key`(`ma_cong_viec_truoc`, `ma_cong_viec_sau`),
    PRIMARY KEY (`ma_quan_he`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `phan_cong` (
    `ma_phan_cong` VARCHAR(30) NOT NULL,
    `ma_cong_viec` VARCHAR(30) NOT NULL,
    `hinh_thuc_giao` ENUM('CA_NHAN', 'NHOM', 'PHONG_BAN') NOT NULL DEFAULT 'CA_NHAN',
    `ma_phong_ban` VARCHAR(30) NULL,
    `ma_nguoi_dung` VARCHAR(30) NOT NULL,
    `vai_tro_trong_task` ENUM('NGUOI_GIAO', 'PHU_TRACH_CHINH', 'PHOI_HOP', 'KIEM_DUYET', 'PHE_DUYET') NOT NULL DEFAULT 'PHU_TRACH_CHINH',
    `trach_nhiem_cu_the` TEXT NOT NULL,
    `gio_phan_bo` DOUBLE NOT NULL DEFAULT 8,
    `tu_ngay` DATE NOT NULL,
    `den_ngay` DATE NOT NULL,
    `ma_nguoi_giao` VARCHAR(30) NOT NULL,
    `trang_thai_nhan_viec` ENUM('CHO_XAC_NHAN', 'DA_NHAN_VIEC', 'XIN_DIEU_CHINH', 'DA_CHUYEN_GIAO', 'DA_THU_HOI') NOT NULL DEFAULT 'CHO_XAC_NHAN',
    `ngay_xac_nhan` DATETIME(3) NULL,
    `ma_nguoi_thay_the` VARCHAR(30) NULL,
    `ly_do_chuyen_giao` TEXT NULL,
    `ngay_giao` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deleted_at` DATETIME(3) NULL,

    INDEX `phan_cong_ma_cong_viec_vai_tro_trong_task_trang_thai_nhan_vi_idx`(`ma_cong_viec`, `vai_tro_trong_task`, `trang_thai_nhan_viec`),
    INDEX `phan_cong_ma_nguoi_dung_tu_ngay_den_ngay_idx`(`ma_nguoi_dung`, `tu_ngay`, `den_ngay`),
    INDEX `phan_cong_deleted_at_idx`(`deleted_at`),
    PRIMARY KEY (`ma_phan_cong`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `nhat_ky_tien_do` (
    `ma_cap_nhat` VARCHAR(30) NOT NULL,
    `ma_cong_viec` VARCHAR(30) NOT NULL,
    `ma_nguoi_cap_nhat` VARCHAR(30) NOT NULL,
    `phan_tram_moi` DOUBLE NOT NULL,
    `so_gio_thuc_te` DOUBLE NOT NULL DEFAULT 0,
    `noi_dung_ket_qua` TEXT NOT NULL,
    `de_nghi_nghiem_thu` BOOLEAN NOT NULL DEFAULT false,
    `ma_nguoi_duyet` VARCHAR(30) NULL,
    `trang_thai_duyet` ENUM('GHI_NHAN', 'CHO_DUYET', 'DAT', 'CHUA_DAT') NOT NULL DEFAULT 'GHI_NHAN',
    `nhan_xet_duyet` TEXT NULL,
    `thoi_gian_cap_nhat` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `thoi_gian_duyet` DATETIME(3) NULL,

    INDEX `nhat_ky_tien_do_ma_cong_viec_idx`(`ma_cong_viec`),
    INDEX `nhat_ky_tien_do_ma_nguoi_cap_nhat_idx`(`ma_nguoi_cap_nhat`),
    INDEX `nhat_ky_tien_do_trang_thai_duyet_idx`(`trang_thai_duyet`),
    PRIMARY KEY (`ma_cap_nhat`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `van_de_dieu_phoi` (
    `ma_dieu_phoi` VARCHAR(30) NOT NULL,
    `nguon_phat_hien` ENUM('TU_DONG', 'NHAN_VIEN', 'QUAN_LY') NOT NULL DEFAULT 'QUAN_LY',
    `ma_cong_viec` VARCHAR(30) NOT NULL,
    `ma_nguoi_lien_quan` VARCHAR(30) NULL,
    `loai_van_de` ENUM('TRUNG_LICH', 'QUA_TAI', 'CHAM_TIEN_DO', 'THIEU_NGUON_LUC', 'CHUA_DAT', 'TRUNG_VIEC') NOT NULL,
    `muc_do_anh_huong` VARCHAR(30) NOT NULL DEFAULT 'TRUNG_BINH',
    `mo_ta_nguyen_nhan` TEXT NOT NULL,
    `danh_gia_deadline` VARCHAR(120) NULL,
    `phuong_an_dieu_phoi` VARCHAR(120) NULL,
    `gia_tri_cu` VARCHAR(250) NULL,
    `gia_tri_moi` VARCHAR(250) NULL,
    `ma_nguoi_dieu_phoi` VARCHAR(30) NULL,
    `han_khac_phuc` DATE NULL,
    `trang_thai` ENUM('MOI_GHI_NHAN', 'DANG_KHAC_PHUC', 'DA_XU_LY_XONG') NOT NULL DEFAULT 'MOI_GHI_NHAN',
    `ket_qua_khac_phuc` TEXT NULL,
    `thoi_gian_tao` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `thoi_gian_hoan_tat` DATETIME(3) NULL,
    `deleted_at` DATETIME(3) NULL,

    INDEX `van_de_dieu_phoi_ma_cong_viec_loai_van_de_trang_thai_idx`(`ma_cong_viec`, `loai_van_de`, `trang_thai`),
    INDEX `van_de_dieu_phoi_trang_thai_idx`(`trang_thai`),
    INDEX `van_de_dieu_phoi_deleted_at_idx`(`deleted_at`),
    PRIMARY KEY (`ma_dieu_phoi`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `tep_dinh_kem` (
    `ma_tep` VARCHAR(40) NOT NULL,
    `loai_doi_tuong` ENUM('YEU_CAU', 'CONG_VIEC', 'TIEN_DO', 'VAN_DE') NOT NULL,
    `ma_doi_tuong` VARCHAR(40) NOT NULL,
    `ten_tep` VARCHAR(255) NOT NULL,
    `duong_dan_url` VARCHAR(500) NOT NULL,
    `loai_mime` VARCHAR(120) NOT NULL,
    `kich_thuoc_kb` INTEGER NOT NULL,
    `ma_nguoi_tai_len` VARCHAR(30) NOT NULL,
    `ngay_tai_len` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deleted_at` DATETIME(3) NULL,

    INDEX `tep_dinh_kem_loai_doi_tuong_ma_doi_tuong_idx`(`loai_doi_tuong`, `ma_doi_tuong`),
    INDEX `tep_dinh_kem_deleted_at_idx`(`deleted_at`),
    PRIMARY KEY (`ma_tep`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `thong_bao` (
    `ma_thong_bao` VARCHAR(40) NOT NULL,
    `ma_nguoi_nhan` VARCHAR(30) NOT NULL,
    `loai_thong_bao` VARCHAR(60) NOT NULL,
    `tieu_de` VARCHAR(250) NOT NULL,
    `noi_dung` TEXT NOT NULL,
    `duong_dan_dich` VARCHAR(250) NULL,
    `kenh_gui` ENUM('IN_APP', 'EMAIL', 'WEB_PUSH') NOT NULL DEFAULT 'IN_APP',
    `da_doc` BOOLEAN NOT NULL DEFAULT false,
    `ngay_gui` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `thong_bao_ma_nguoi_nhan_da_doc_idx`(`ma_nguoi_nhan`, `da_doc`),
    PRIMARY KEY (`ma_thong_bao`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `nhat_ky_he_thong` (
    `ma_log` VARCHAR(40) NOT NULL,
    `ma_nguoi_dung` VARCHAR(30) NULL,
    `vai_tro` VARCHAR(40) NULL,
    `hanh_dong` VARCHAR(150) NOT NULL,
    `bang_tac_dong` VARCHAR(80) NOT NULL,
    `ma_ban_ghi` VARCHAR(50) NOT NULL,
    `du_lieu_cu` JSON NULL,
    `du_lieu_moi` JSON NULL,
    `ip` VARCHAR(64) NULL,
    `thoi_gian` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `nhat_ky_he_thong_ma_nguoi_dung_idx`(`ma_nguoi_dung`),
    INDEX `nhat_ky_he_thong_bang_tac_dong_ma_ban_ghi_idx`(`bang_tac_dong`, `ma_ban_ghi`),
    INDEX `nhat_ky_he_thong_thoi_gian_idx`(`thoi_gian`),
    PRIMARY KEY (`ma_log`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `phong_ban` ADD CONSTRAINT `phong_ban_ma_phong_ban_cha_fkey` FOREIGN KEY (`ma_phong_ban_cha`) REFERENCES `phong_ban`(`ma_phong_ban`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `nguoi_dung` ADD CONSTRAINT `nguoi_dung_ma_phong_ban_fkey` FOREIGN KEY (`ma_phong_ban`) REFERENCES `phong_ban`(`ma_phong_ban`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `phien_dang_nhap` ADD CONSTRAINT `phien_dang_nhap_ma_nguoi_dung_fkey` FOREIGN KEY (`ma_nguoi_dung`) REFERENCES `nguoi_dung`(`ma_nguoi_dung`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `loai_cong_viec` ADD CONSTRAINT `loai_cong_viec_ma_nhom_fkey` FOREIGN KEY (`ma_nhom`) REFERENCES `nhom_cong_viec`(`ma_nhom`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `lich_lam_viec_ngay_nghi` ADD CONSTRAINT `lich_lam_viec_ngay_nghi_ma_nguoi_dung_fkey` FOREIGN KEY (`ma_nguoi_dung`) REFERENCES `nguoi_dung`(`ma_nguoi_dung`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `yeu_cau_cong_viec` ADD CONSTRAINT `yeu_cau_cong_viec_ma_nguoi_yeu_cau_fkey` FOREIGN KEY (`ma_nguoi_yeu_cau`) REFERENCES `nguoi_dung`(`ma_nguoi_dung`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `yeu_cau_cong_viec` ADD CONSTRAINT `yeu_cau_cong_viec_ma_nguoi_tham_dinh_fkey` FOREIGN KEY (`ma_nguoi_tham_dinh`) REFERENCES `nguoi_dung`(`ma_nguoi_dung`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `yeu_cau_cong_viec` ADD CONSTRAINT `yeu_cau_cong_viec_ma_loai_fkey` FOREIGN KEY (`ma_loai`) REFERENCES `loai_cong_viec`(`ma_loai`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `du_an` ADD CONSTRAINT `du_an_ma_quan_ly_fkey` FOREIGN KEY (`ma_quan_ly`) REFERENCES `nguoi_dung`(`ma_nguoi_dung`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cong_viec` ADD CONSTRAINT `cong_viec_ma_yeu_cau_fkey` FOREIGN KEY (`ma_yeu_cau`) REFERENCES `yeu_cau_cong_viec`(`ma_yeu_cau`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cong_viec` ADD CONSTRAINT `cong_viec_ma_du_an_fkey` FOREIGN KEY (`ma_du_an`) REFERENCES `du_an`(`ma_du_an`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cong_viec` ADD CONSTRAINT `cong_viec_ma_cong_viec_cha_fkey` FOREIGN KEY (`ma_cong_viec_cha`) REFERENCES `cong_viec`(`ma_cong_viec`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cong_viec` ADD CONSTRAINT `cong_viec_ma_loai_fkey` FOREIGN KEY (`ma_loai`) REFERENCES `loai_cong_viec`(`ma_loai`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cong_viec` ADD CONSTRAINT `cong_viec_ma_nguoi_tao_fkey` FOREIGN KEY (`ma_nguoi_tao`) REFERENCES `nguoi_dung`(`ma_nguoi_dung`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `phu_thuoc_cong_viec` ADD CONSTRAINT `phu_thuoc_cong_viec_ma_cong_viec_truoc_fkey` FOREIGN KEY (`ma_cong_viec_truoc`) REFERENCES `cong_viec`(`ma_cong_viec`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `phu_thuoc_cong_viec` ADD CONSTRAINT `phu_thuoc_cong_viec_ma_cong_viec_sau_fkey` FOREIGN KEY (`ma_cong_viec_sau`) REFERENCES `cong_viec`(`ma_cong_viec`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `phan_cong` ADD CONSTRAINT `phan_cong_ma_cong_viec_fkey` FOREIGN KEY (`ma_cong_viec`) REFERENCES `cong_viec`(`ma_cong_viec`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `phan_cong` ADD CONSTRAINT `phan_cong_ma_phong_ban_fkey` FOREIGN KEY (`ma_phong_ban`) REFERENCES `phong_ban`(`ma_phong_ban`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `phan_cong` ADD CONSTRAINT `phan_cong_ma_nguoi_dung_fkey` FOREIGN KEY (`ma_nguoi_dung`) REFERENCES `nguoi_dung`(`ma_nguoi_dung`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `phan_cong` ADD CONSTRAINT `phan_cong_ma_nguoi_giao_fkey` FOREIGN KEY (`ma_nguoi_giao`) REFERENCES `nguoi_dung`(`ma_nguoi_dung`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `phan_cong` ADD CONSTRAINT `phan_cong_ma_nguoi_thay_the_fkey` FOREIGN KEY (`ma_nguoi_thay_the`) REFERENCES `nguoi_dung`(`ma_nguoi_dung`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `nhat_ky_tien_do` ADD CONSTRAINT `nhat_ky_tien_do_ma_cong_viec_fkey` FOREIGN KEY (`ma_cong_viec`) REFERENCES `cong_viec`(`ma_cong_viec`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `nhat_ky_tien_do` ADD CONSTRAINT `nhat_ky_tien_do_ma_nguoi_cap_nhat_fkey` FOREIGN KEY (`ma_nguoi_cap_nhat`) REFERENCES `nguoi_dung`(`ma_nguoi_dung`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `nhat_ky_tien_do` ADD CONSTRAINT `nhat_ky_tien_do_ma_nguoi_duyet_fkey` FOREIGN KEY (`ma_nguoi_duyet`) REFERENCES `nguoi_dung`(`ma_nguoi_dung`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `van_de_dieu_phoi` ADD CONSTRAINT `van_de_dieu_phoi_ma_cong_viec_fkey` FOREIGN KEY (`ma_cong_viec`) REFERENCES `cong_viec`(`ma_cong_viec`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `van_de_dieu_phoi` ADD CONSTRAINT `van_de_dieu_phoi_ma_nguoi_lien_quan_fkey` FOREIGN KEY (`ma_nguoi_lien_quan`) REFERENCES `nguoi_dung`(`ma_nguoi_dung`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `van_de_dieu_phoi` ADD CONSTRAINT `van_de_dieu_phoi_ma_nguoi_dieu_phoi_fkey` FOREIGN KEY (`ma_nguoi_dieu_phoi`) REFERENCES `nguoi_dung`(`ma_nguoi_dung`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tep_dinh_kem` ADD CONSTRAINT `tep_dinh_kem_ma_nguoi_tai_len_fkey` FOREIGN KEY (`ma_nguoi_tai_len`) REFERENCES `nguoi_dung`(`ma_nguoi_dung`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `thong_bao` ADD CONSTRAINT `thong_bao_ma_nguoi_nhan_fkey` FOREIGN KEY (`ma_nguoi_nhan`) REFERENCES `nguoi_dung`(`ma_nguoi_dung`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `nhat_ky_he_thong` ADD CONSTRAINT `nhat_ky_he_thong_ma_nguoi_dung_fkey` FOREIGN KEY (`ma_nguoi_dung`) REFERENCES `nguoi_dung`(`ma_nguoi_dung`) ON DELETE SET NULL ON UPDATE CASCADE;
