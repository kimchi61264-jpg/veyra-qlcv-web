import { Router } from 'express';
import { authJwt } from '../../middlewares/authJwt';
import { validateBody } from '../../middlewares/validateSchema';
import * as ctrl from './auth.controller';
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema
} from './auth.schema';

export const authRouter = Router();

authRouter.post('/register', validateBody(registerSchema), ctrl.register);
authRouter.post('/login', validateBody(loginSchema), ctrl.login);
authRouter.post('/logout', ctrl.logout);
authRouter.post('/forgot-password', validateBody(forgotPasswordSchema), ctrl.forgotPassword);
authRouter.post('/reset-password', validateBody(resetPasswordSchema), ctrl.resetPassword);
authRouter.get('/me', authJwt, ctrl.getMe);
authRouter.patch('/me', authJwt, validateBody(changePasswordSchema), ctrl.updateMe);