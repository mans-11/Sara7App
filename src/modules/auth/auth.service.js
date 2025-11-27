import userModel, { providerEnum } from "../../db/models/user.model.js";
import { successResponse } from "../../utils/successResponse.utils.js";
import * as dbService from "../../db/dbService.js";
import { asymmetricEncript } from "../../utils/encryption/encryption.utils.js";
import { compare, hash } from "../../utils/hashing/hashing.utils.js";
import { eventEmitter } from "../../utils/events/email.event.utils.js";
import { customAlphabet } from "nanoid";
import { generateToken, getNewLoginCredentials, verifyToken } from "../../utils/tokens/token.utils.js";
import { v4 as uuid } from "uuid";
import TokenModel from "../../db/models/token.model.js";
import { OAuth2Client } from "google-auth-library";

const otpExpires = new Date(Date.now() + 4 * 60 * 1000);

export const signup = async (req, res, next) => {
  const {
    firstName,
    lastName,
    email,
    password,
    gender,
    phoneNumber,
    role,
  } = req.body;

  const checkUser = await dbService.findOne({
    model: userModel,
    filter: { email },
  });
  if (checkUser) {
    return next(new Error("user already exist", { cause: 409 }));
  }

  
  const otp = customAlphabet("o123456789asdfghjklpoiutrewqzvxnm", 6)();
  const user = await dbService.create({
    model: userModel,
    data: [
      {
        firstName,
        lastName,
        email,
        password: await hash({ plaintext: password }),
        confirmEmailOTP: await hash({ plaintext: otp }),
        OTPExpires: otpExpires,
        gender,
        phoneNumber: asymmetricEncript(phoneNumber),
        role,
      },
    ],
  });

  eventEmitter.emit("confirmEmail", { to: email, otp, firstName });

  return successResponse({
    res,
    statusCode: 201,
    message: "user created succesfully",
    data: { user },
  });
};

export const login = async (req, res, next) => {
  const { email, password } = req.body;
  const checkUser = await dbService.findOne({
    model: userModel,
    filter: { email },
  });

  if (!checkUser) {
    return next(new Error("user not found", { cause: 404 }));
  }
  if (
    !(await compare({
      plaintext: password,
      hash: checkUser.password,
    }))
  )
    return next(new Error("Invalid Email or Password", { cause: 400 }));
  if (!checkUser.confirmEmail)
    return next(new Error("confirm your email", { cause: 400 }));

  const credentials = await getNewLoginCredentials(checkUser);

  return successResponse({
    res,
    statusCode: 200,
    message: "User logged in successfully",
    data: {credentials},
  });
};

export const confirmEmail = async (req, res, next) => {
  const { email, otp } = req.body;
  const checkUser = await dbService.findOne({
    model: userModel,
    filter: {
      email,
      confirmEmail: { $exists: false },
      confirmEmailOTP: { $exists: true },
    },
  });

  if (!checkUser) {
    return next(
      new Error("User not found or email already confirmed", { cause: 404 })
    );
  }
  if (
    !(await compare({
      plaintext: otp,
      hash: checkUser.confirmEmailOTP,
    }))
  )
    return next(new Error("Invalid OTP", { cause: 400 }));
  
  await dbService.updateOne({
    model: userModel,
    filter: { email },
    data: {
      confirmEmail: Date.now(),
      $unset: { confirmEmailOTP: true },
      $inc: { __v: 1 },
    },
  });

  return successResponse({
    res,
    statusCode: 200,
    message: "Email confirmed successfully",
    data: { checkUser },
  });
};

export const logOut = async (req, res, next) => {
  await dbService.create({
    model: TokenModel,
    data: [
      {
        jwtid: req.decoded.jti,
        expiresIn: new Date(req.decoded.exp * 1000),
        userId: req.user._id,
      },
    ],
  });

  return successResponse({
    res,
    statusCode: 200,
    message: "Logged out successfully",
  });
};

export const refreshToken = async (req, res, next) => {
  const user = req.user;
 const credentials = await getNewLoginCredentials(user);


  return successResponse({
    res,
    statusCode: 200,
    message: "Token Refreshed Successfully",
    data: { credentials },
  });
};

export const forgetPassword = async (req, res, next) => {
  const { email } = req.body;

  const generateOTP = customAlphabet("0123456789hakjkdgsd", 6);
  const otp = generateOTP();

  const user = await dbService.findOneAndUpdate({
    model: userModel,
    filter: {
      email,
      confirmEmail: { $exists: true },
    },
    data: {
      forgetPasswordOTP: await hash({ plaintext: otp }),
      forgetPasswordOTPExpires: otpExpires,
    },
  });

  if (!user) {
    return next(
      new Error("User Not Found or Email is Invalid", { cause: 404 })
    );
  }
  eventEmitter.emit("forgetPassword", {
    to: email,
    firstName: user.firstName,
    otp,
  });

  return successResponse({
    res,
    statusCode: 200,
    message: "Check your inbox for the OTP code.",
    data: { user },
  });
};

export const resetPassword = async (req, res, next) => {
  const { email, otp, password } = req.body;
  const user = await dbService.findOne({
    model: userModel,
    filter: { email, confirmEmail: { $exists: true } },
  });
  if (!user) return next(new Error("Invalid Account", { cause: 404 }));
  if (!(await compare({ plaintext: otp, hash: user.forgetPasswordOTP })))
    return next(new Error("Invalid OTP", { cause: 400 }));

  await dbService.updateOne({
    model: userModel,
    filter: {
      email,
    },
    data: {
      password: await hash({ plaintext: password }),
      $unset: { forgetPasswordOTP: true },
      $inc: { __v: 1 },
    },
  });

  return successResponse({
    res,
    statusCode: 200,
    message: "Password reset successfully",
  });
};

async function verifyGoogleAccount({ idToken }) {
  const client = new OAuth2Client();
  const ticket = await client.verifyIdToken({
    idToken,
    audience: process.env.CLIENT_ID,
  });
  const payload = ticket.getPayload();
  return payload;
}

export const loginWithGmail = async (req, res, next) => {
  const { idToken } = req.body;

  const { email, email_verified, given_name, family_name } =
    await verifyGoogleAccount
({ idToken });
  if (!email_verified)
    return next(new Error("Email not Verified", { cause: 401 }));
  const user = await dbService.findOne({
    model: userModel,
    filter: { email },
  });

  if (user) {
    if (user.providers === providerEnum.GOOGLE) {
      const credentials = await getNewLoginCredentials(user);

      return successResponse({
        res,
        statusCode: 200,
        message: "Token Refreshed Successfully",
        data: {credentials},
      });
    }
  }
  const newUser = await dbService.create({
    model: userModel,
    data: [
      {
        firstName: given_name,
        lastName: family_name,
        email,
        confirmEmail: Date.now(),
        providers: providerEnum.GOOGLE,
      },
    ],
  });

  const credentials = await getNewLoginCredentials(newUser);

  return successResponse({
    res,
    statusCode: 200,
    message: "login Successfully",
   data: { credentials },
  });
};








