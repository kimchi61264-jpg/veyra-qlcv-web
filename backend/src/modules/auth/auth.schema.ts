import { z } from 'zod';

export const registerSchema = z.object({
  ho_ten: z.string().trim().min(2, 'Họ tên tối thiểu 2 ký tự'),
  email: z.string().trim().email('Email không hợp lệ').toLowerCase(),
  mat_khau: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự'),
  so_dien_thoai: z.string().trim().optional()
});

export const loginSchema = z.object({
  email: z.string().trim().email('Email không hợp lệ').toLowerCase(),
  mat_khau: z.string().min(1, 'Vui lòng nhập mật khẩu')
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Email không hợp lệ').toLowerCase()
});

export const resetPasswordSchema = z.object({
  email: z.string().trim().email('Email không hợp lệ').toLowerCase(),
  ma_otp: z.string().trim().length(6, 'Mã OTP gồm đúng 6 chữ số'),
  mat_khau_moi: z.string().min(6, 'Mật khẩu mới tối thiểu 6 ký tự')
});

export const changePasswordSchema = z.object({
  ho_ten: z.string().trim().min(2).optional(),
  so_dien_thoai: z.string().trim().optional(),
  mat_khau_cu: z.string().optional(),
  mat_khau_moi: z.string().min(6, 'Mật khẩu mới tối thiểu 6 ký tự').optional()
});