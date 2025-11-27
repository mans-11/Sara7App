import joi from "joi";
import { generalFields } from "../../middleware/validation.middlewar.js";
import { fileValidation } from "../../utils/multer/local.multer.js";




export const profileImageSchema = {
    file: joi.object({
        fieldname: joi.string().valid("profileImage").required(),
        originalname: joi.string().required(),
        encoding: joi.string().required(),
        mimetype: joi.string().valid(...fileValidation.images).required(),
        size: generalFields.file.size.max(5 * 1024 * 1024),
        filename: generalFields.file.filename.required(),
        path: generalFields.file.path.required(),
        finalPath: joi.string().required(),
        destination: generalFields.file.destination.required(),
        
    }).required()
};

export const coverImagesSchema = {
    file: joi.object({
        fieldname: joi.string().valid("coverImages").required(),
        originalname: joi.string().required(),
        encoding: joi.string().required(),
        mimetype: joi.string().valid(...fileValidation.images).required(),
        size: generalFields.file.size.max(5 * 1024 * 1024),
        filename: generalFields.file.filename.required(),
        path: generalFields.file.path.required(),
        finalPath: joi.string().required(),
        destination: generalFields.file.destination.required(),

        
        
    }).required()
};

export const freezeAccountSchema = {
    params: joi.object({
        userId: generalFields.id,
    }),
};


export const restoreAccountSchema = {
    params: joi.object({
        userId: generalFields.id.required(),
    }),
};