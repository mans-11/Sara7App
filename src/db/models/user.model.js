import mongoose from "mongoose";
import { type } from "node:os";
export const genderEnum = {
  MALE: "MALE",
  FEMALE: "FEMALE",
};

export const providerEnum = {
  SYSTEM: "SYSTEM",
  GOOGLE: "GOOGLE"
};
export const roleEnum = {
  USER: "USER",
  ADMIN: "ADMIN",
};

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
      minlength: [2, "first Name must be at least 2 characters long "],
      maxlength: [20, "first Name must be at most 2 characters long "],
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
      minlength: [2, "first Name must be at least 2 characters long "],
      maxlength: [20, "first Name must be at most 2 characters long "],
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: function () {
        return providerEnum.GOOGLE ? false : true;
      },
    },
    gender: {
      type: String,
      enum: {
        values: Object.values(genderEnum),
        message: "is not a vaild gender",
      },
      default: genderEnum.MALE,
    },
    
    providers: {
      type: String,
      enum: {
        values: Object.values( providerEnum),
        message: "is not a vaild gender",
      },
      default: providerEnum.SYSTEM,
    },
    role: {
      type: String,
      enum: {
        values: Object.values( roleEnum),
        message: "is not a vaild Role",
      },
      default: roleEnum.USER,
    },
    freezedAt: Date,
    freezedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    restoredAt: Date,
    restoredBy:{type:mongoose.Schema.Types.ObjectId,ref:"User"},
    phoneNumber: String,
    profileImage: String,
    coverImages: [String],
    cloudProfieImage: { public_id: String, secure_url: String },
    cloudCoverImages:[{ public_id: String, secure_url: String }],
    confirmEmail: Date,
    confirmEmailOTP: String,
    forgetPasswordOTP: String,
    forgetPasswordOTPExpires: Date,
    OTPExpires:Date,
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);
userSchema.virtual("messages", {
  localField: "_id",
  foreignField: "reciverId",
  ref: "Message",
});
const userModel = mongoose.models.User || mongoose.model("User", userSchema);
export default userModel;
