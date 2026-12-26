import { NextFunction, Request, Response } from 'express';
import { env } from '../../config/env';
import { sendSuccess } from '../../utils/apiResponse';
import * as authService from './auth.service';

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await authService.registerUser(req.body);
    return sendSuccess(res, data, 201);
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await authService.loginUser(req.body, req.ip);
    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });
    return sendSuccess(res, { accessToken: result.accessToken, user: result.user });
  } catch (err) {
    next(err);
  }
}

export async function logout(req: Request, res: Response, next: NextFunction) {
  try {
    await authService.logoutUser(req.cookies?.refreshToken as string | undefined);
    res.clearCookie('refreshToken');
    return sendSuccess(res, { message: 'Đăng xuất thành công.' });
  } catch (err) {
    next(err);
  }
}

export async function forgotPassword(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await authService.requestPasswordResetOtp(req.body.email);
    return sendSuccess(res, data);
  } catch (err) {
    next(err);
  }
}

export async function resetPassword(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await authService.resetPasswordWithOtp(req.body);
    return sendSuccess(res, data);
  } catch (err) {
    next(err);
  }
}

export async function getMe(req: Request, res: Response) {
  return sendSuccess(res, req.user);
}

export async function updateMe(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await authService.updateMyProfile(req.user!.ma_nguoi_dung, req.body);
    return sendSuccess(res, data);
  } catch (err) {
    next(err);
  }
}