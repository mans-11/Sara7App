import joi from "joi";
import { generalFields } from "../../middleware/validation.middlewar.js";

export const signUpSchema = {
  body: joi.object({
    firstName: generalFields.firstName.required(),
    lastName: generalFields.lastName.required(),

    email: generalFields.email.required(),

    password: generalFields.password.required(),
    confirmPassword: generalFields.confirmPassword,
    gender: generalFields.gender,
    phoneNumber: generalFields.phoneNumber,
    role:generalFields.role,
    
  }),
};

export const logInSchema = {
  body: joi.object({
    email: generalFields.email.required(),
    password: generalFields.password.required(),
  }),
};

export const confirmEmailSchema = {
  body: joi.object({
    email: generalFields.email.required(),
    otp: generalFields.otp.required(),
  }),
};


export const forgetPasswordSchema = {
  body: joi.object({
    email: generalFields.email.required(),    
  }),
};


export const resetPasswordSchema = {
  body: joi.object({
    email: generalFields.email.required(),
    otp: generalFields.otp.required(),
    password: generalFields.password.required(),
    confirmPassword: generalFields.confirmPassword,
  }),
};
