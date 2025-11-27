import { Router } from "express";
import * as authService from "./auth.service.js";
import { authentication, tokenTypeEnum } from "../../middleware/auth.middleware.js";
import { validation } from "../../middleware/validation.middlewar.js";
import { confirmEmailSchema, logInSchema, signUpSchema,forgetPasswordSchema,resetPasswordSchema } from "./auth.validation.js";

const router = Router();

router.post("/signup", validation(signUpSchema), authService.signup);

router.post("/login", validation(logInSchema), authService.login);

router.patch("/confirm-email", validation(confirmEmailSchema), authService.confirmEmail);

router.post("/revoke-token", authentication({ tokenType:tokenTypeEnum.ACCESS }), authService.logOut);

router.post("/refresh-token",authentication({ tokenType:tokenTypeEnum.REFRESH }) ,authService.refreshToken);

router.patch("/forget-password", validation(forgetPasswordSchema), authService.forgetPassword);

router.patch("/reset-password", validation(resetPasswordSchema), authService.resetPassword);

router.post("/social-login", authService.loginWithGmail);
 



export default router;
