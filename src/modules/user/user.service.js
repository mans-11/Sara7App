import *as dbService from "../../db/dbService.js";
import userModel, { roleEnum } from "../../db/models/user.model.js";
import { cloudinaryConfig } from "../../utils/multer/cloudinary.config.js";
import { successResponse } from "../../utils/successResponse.utils.js";



export const listAllUsers = async (req, res, next) => {
    let users = await dbService.find({
        model: userModel,
        populate: [{ path: "messages", select: "content -_id" }]
    });

    
    return successResponse({
        res,
        statusCode: 200,
        message: "user fetched succesfully",
        data: { users },
    });
};

export const updateProfile = async (req, res, next) => {
    const { firstName, lastName, gender, } = req.body;


    const user = await dbService.findByIdAndUpdate({
        model: userModel,
        id: req.decoded.id,
        data: { firstName, lastName, gender, },
    });

    return successResponse({
        res,
        statusCode: 200,
        message: "user updated successfully",
        data: { user },
    });
};



export const profileImage = async (req, res, next) => {
    
    const { public_id, secure_url } = await cloudinaryConfig().uploader.upload(
        req.file.path,
        {
            folder: `Sara7App/Users/${req.user._id}`
        });
    const user = await dbService.findOneAndUpdate({
        model: userModel,
        filter: { _id: req.user._id },
        data: { cloudProfileImage: { public_id, secure_url } },
        
    });
    if (req.user.cloudProfileImage?.public_id) {
        await cloudinaryConfig().uploader.destroy(
            req.user.cloudProfileImage.public_id
        );
    };
   

    return successResponse({
        res,
        statusCode: 200,
        message: "Image updated successfully",
        data: { user },
    });
};



export const coverImages = async (req, res, next) => {
    const attachments = [];
    for (const file of req.files ) {
        const { public_id, secure_url } = await cloudinaryConfig().uploader.upload(file.path, {
            folder: `Sara7App/Users/${req.user._id}`
        });
        attachments.push({ public_id, secure_url });
    }
        
        
    const user = await dbService.findOneAndUpdate({
        model: userModel,
        filter: { _id: req.user._id },
        data: { cloudCoverImages: attachments },
    });

    return successResponse({
        res,
        statusCode: 200,
        message: "Image updated successfully",
        data: { user },
    });
};


export const freezeAccount = async (req, res, next) => {
    const { userId } = req.params;
    if (userId && req.user.role !== roleEnum.ADMIN) {
        return next(new Error(" You are not authorized to freeze this Account "));
    }
    const updatedUser = await dbService.findOneAndUpdate(
        {
            model: userModel,
            filter: {
                _id: userId || req.user._id,
                freezedAt: { $exists: false },
            },
            data: {
                freezedAt: Date.now(),
                freezedBy: req.user._id,
            },
           
        }
        
    );
    return updatedUser ? successResponse({
        res, statusCode: 200, message: "profille freezed successfully",
        data: { user: updatedUser },
    }) : next(new Error("Invalid Account"))
};

export const restorAccount = async (req, res, next) => {
    const { userId } = req.params;
       const updatedUser = await dbService.findOneAndUpdate(
        {
            model: userModel,
            filter: {
                _id: userId,
                freezedAt: { $exists: true },
                freezedBy: { $exists: true},
            },
            data: {
                   $unset:{
                    freezedAt:  true,
                    freezedBy:  true,
                },
                restoredAt: Date.now(),
                restoredBy:req.user._id,
            },
           
        }
        
    );
    return updatedUser ? successResponse({
        res, statusCode: 200, message: "profille restored successfully", data: { user: updatedUser },
    }) : next(new Error("Invalid Account"))
};