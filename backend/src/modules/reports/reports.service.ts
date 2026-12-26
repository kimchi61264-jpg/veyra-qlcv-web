import { TrangThaiCongViec, TrangThaiDieuPhoi, TrangThaiNhanViec, TrangThaiYeuCau, VaiTroTrongTask } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { toDateOnly } from '../../utils/workingDays';

export async function getDashboardSummary() {
  const today = toDateOnly(new Date());

  const [tasks, requests, projects, staffList, openIssues, recentLogs] = await Promise.all([
    prisma.congViec.findMany({
      where: { deleted_at: null, trang_thai: { not: TrangThaiCongViec.DA_HUY } },
      include: {
        phan_congs: {
          where: {
            deleted_at: null,
            trang_thai_nhan_viec: { notIn: [TrangThaiNhanViec.DA_CHUYEN_GIAO, TrangThaiNhanViec.DA_THU_HOI] }
          }
        }
      }
    }),
    prisma.yeuCauCongViec.findMany({ where: { deleted_at: null } }),
    prisma.duAn.findMany({ where: { deleted_at: null } }),
    prisma.nguoiDung.findMany({
      where: { deleted_at: null, trang_thai: 'HOAT_DONG' },
      select: { ma_nguoi_dung: true, ho_ten: true, vai_tro_he_thong: true, gio_lam_chuan_ngay: true }
    }),
    prisma.vanDeDieuPhoi.count({
      where: { deleted_at: null, trang_thai: { not: TrangThaiDieuPhoi.DA_XU_LY_XONG } }
    }),
    prisma.nhatKyHeThong.findMany({
      include: { nguoi_dung: { select: { ho_ten: true } } },
      orderBy: { thoi_gian: 'desc' },
      take: 6
    })
  ]);

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.trang_thai === TrangThaiCongViec.HOAN_THANH).length;
  const inProgressTasks = tasks.filter(
    (t) => t.trang_thai === TrangThaiCongViec.DANG_THUC_HIEN || t.trang_thai === TrangThaiCongViec.CHO_KIEM_DUYET
  ).length;
  const overdueTasks = tasks.filter(
    (t) => t.trang_thai !== TrangThaiCongViec.HOAN_THANH && toDateOnly(t.deadline) < today
  ).length;

  const topLevelTasks = tasks.filter((t) => !t.ma_cong_viec_cha);
  const avgProgress =
    topLevelTasks.length > 0
      ? Math.round((topLevelTasks.reduce((s, t) => s + t.phan_tram_hoan_thanh, 0) / topLevelTasks.length) * 10) / 10
      : 0;
  const totalPlannedHours = topLevelTasks.reduce((s, t) => s + t.gio_du_kien_kh, 0);
  const totalActualHours = tasks.reduce((s, t) => s + t.tong_gio_thuc_te, 0);
  const pendingRequests = requests.filter((r) => r.trang_thai === TrangThaiYeuCau.CHO_TIEP_NHAN).length;

  const staffPerformance = staffList.map((st) => {
    const myMainTasks = tasks.filter((t) =>
      t.phan_congs.some(
        (p) => p.ma_nguoi_dung === st.ma_nguoi_dung && p.vai_tro_trong_task === VaiTroTrongTask.PHU_TRACH_CHINH
      )
    );
    const doneOnTime = myMainTasks.filter(
      (t) =>
        t.trang_thai === TrangThaiCongViec.HOAN_THANH &&
        (!t.ngay_hoan_thanh_tt || toDateOnly(t.ngay_hoan_thanh_tt) <= toDateOnly(t.deadline))
    ).length;
    const myOverdue = myMainTasks.filter(
      (t) => t.trang_thai !== TrangThaiCongViec.HOAN_THANH && toDateOnly(t.deadline) < today
    ).length;
    const assignedHours = tasks.reduce((sum, t) => {
      const myAssign = t.phan_congs.find((p) => p.ma_nguoi_dung === st.ma_nguoi_dung);
      return sum + (myAssign?.gio_phan_bo ?? 0);
    }, 0);
    const score = Math.max(0, Math.min(100, 85 + doneOnTime * 5 - myOverdue * 15));

    return {
      ma_nguoi_dung: st.ma_nguoi_dung,
      ho_ten: st.ho_ten,
      vai_tro_he_thong: st.vai_tro_he_thong,
      so_viec_phu_trach: myMainTasks.length,
      hoan_thanh_dung_han: doneOnTime,
      dang_qua_han: myOverdue,
      gio_phan_bo: assignedHours,
      diem_hieu_suat: score
    };
  });

  const projectProgress = projects.map((proj) => {
    const pTasks = tasks.filter((t) => t.ma_du_an === proj.ma_du_an);
    const pDone = pTasks.filter((t) => t.trang_thai === TrangThaiCongViec.HOAN_THANH).length;
    const pOverdue = pTasks.filter(
      (t) => t.trang_thai !== TrangThaiCongViec.HOAN_THANH && toDateOnly(t.deadline) < today
    ).length;
    const pAvg =
      pTasks.length > 0
        ? Math.round(pTasks.reduce((s, t) => s + t.phan_tram_hoan_thanh, 0) / pTasks.length)
        : 0;
    return {
      ma_du_an: proj.ma_du_an,
      ten_du_an: proj.ten_du_an,
      totalTasks: pTasks.length,
      completedTasks: pDone,
      overdueTasks: pOverdue,
      avgProgress: pAvg
    };
  });

  const otherTasks = Math.max(0, totalTasks - completedTasks - inProgressTasks - overdueTasks);

  return {
    kpi: {
      totalTasks,
      completedTasks,
      inProgressTasks,
      overdueTasks,
      otherTasks,
      avgProgress,
      totalPlannedHours,
      totalActualHours,
      pendingRequests,
      openIssues
    },
    projectProgress,
    staffPerformance,
    recentActivities: recentLogs.map((l) => ({
      ma_log: l.ma_log,
      nguoi_thuc_hien: l.nguoi_dung?.ho_ten ?? 'Hệ thống',
      hanh_dong: l.hanh_dong,
      bang_tac_dong: l.bang_tac_dong,
      ma_ban_ghi: l.ma_ban_ghi,
      thoi_gian: l.thoi_gian
    }))
  };
}

export async function listAuditLogs(limit = 50) {
  return prisma.nhatKyHeThong.findMany({
    include: { nguoi_dung: { select: { ho_ten: true, email: true } } },
    orderBy: { thoi_gian: 'desc' },
    take: Math.min(200, Math.max(1, limit))
  });
}

export async function exportTasksCsv(): Promise<string> {
  const tasks = await prisma.congViec.findMany({
    where: { deleted_at: null },
    orderBy: { ngay_tao: 'asc' }
  });
  const header = 'MaCV,TenCongViec,CapDo,TrangThai,TienDo(%),GioDuKien,GioThucTe,Deadline';
  const rows = tasks.map((t) =>
    [
      t.ma_cong_viec,
      `"${t.ten_cong_viec.replace(/"/g, '""')}"`,
      t.cap_do,
      t.trang_thai,
      t.phan_tram_hoan_thanh,
      t.gio_du_kien_kh,
      t.tong_gio_thuc_te,
      t.deadline.toISOString().slice(0, 10)
    ].join(',')
  );
  return '\uFEFF' + [header, ...rows].join('\r\n');
}
