import joi from "joi";
import { genderEnum, roleEnum } from "../db/models/user.model.js";
import { Types } from "mongoose";
export const validation = (schema) => {
  return (req, res, next) => {
    const validationError = [];
    for (const key of Object.keys(schema)) {
      const validationResult = schema[key].validate(req[key], {
        abortEarly: false,
      });
      if (validationResult.error) {
        validationError.push({
          key,
          details: validationResult.error.details,
        });
      }
    }
    if (validationError.length)
      return res
        .status(408)
        .json({ message: "Validation Error", details: validationError });
    return next();
  };
};

export const generalFields = {
  firstName: joi.string().min(2).max(20).required().messages({
    "string.max": "firstName must be at most 20 characters long",
    "string,min": "firstName must be at least 2 characters long",
    "any.required": "firstName is mandatory",
  }),

  lastName: joi.string().min(2).max(20).messages({
    "string.max": "lastName must be at most 20 characters long",
    "string,min": "lastName must be at least 2 characters long",
    "any.required": "lastName is mandatory",
  }),

  email:joi.string().email(),
  password: joi.string().required(),
  confirmPassword: joi.ref("password"),
  
  gender: joi
    .string()
    .valid(...Object.values(genderEnum))
    .default(genderEnum.MALE),
  phoneNumber: joi.string().pattern(new RegExp(/^01[0125][0-8]{8}$/)),
  role:joi.string().valid(...Object.values(roleEnum)).default(roleEnum.USER),
  otp: joi.string(),
  id: joi.string().custom((value, helper) => {
    return (
      Types.ObjectId.isValid(value) ||
      helper.message("Invalid ObjectId Format ")
    );
  }),


  file: {
    fieldname: joi.string(),
    originalname: joi.string(),
    encoding: joi.string(),
    mimetype: joi.string(),
    size: joi.number().positive(),
    destination: joi.string(),
    filename: joi.string(),
    finalPath: joi.string(),
    path: joi.string(), 
  },

};



