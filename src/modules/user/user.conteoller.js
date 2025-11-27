import { Router } from "express";
import * as userService from "./user.service.js";
import { authentication, authorization, tokenTypeEnum } from "../../middleware/auth.middleware.js";
import { fileValidation, localFileUpload } from "../../utils/multer/local.multer.js";
import { validation } from "../../middleware/validation.middlewar.js";
import{coverImagesSchema, freezeAccountSchema, profileImageSchema, restoreAccountSchema} from "./user.validation.js"
import { cloudFileUploadMulter } from "../../utils/multer/cloud.multer.js";
import { roleEnum } from "../../db/models/user.model.js";

const router = Router();

router.get("/", userService.listAllUsers);

router.patch("/update",
    authentication({ tokenType: tokenTypeEnum.ACCESS }),
    authorization({ accessRoles: [roleEnum.USER] }),
    userService.updateProfile);

router.patch("/profile-image",
    authentication({ tokenType: tokenTypeEnum.ACCESS }),
    cloudFileUploadMulter({validation:[...fileValidation.images]}).single("profileImage"),
    userService.profileImage);

router.patch("/cover-images",
    authentication({ tokenType: tokenTypeEnum.ACCESS }),  
    cloudFileUploadMulter({validation:[...fileValidation.images]}).array("coverImages",5),
    userService.coverImages);

router.delete("{/:userId}/freeze-account",
    authentication({ tokenType: tokenTypeEnum.ACCESS }),
    authorization({ accessRoles: [roleEnum.USER, roleEnum.ADMIN] }),
    validation(freezeAccountSchema),
    userService.freezeAccount
);

router.patch("{/:userId}/restore-account",
    authentication({ tokenType: tokenTypeEnum.ACCESS }),
    authorization({ accessRoles: [roleEnum.USER, roleEnum.ADMIN] }),
    validation(restoreAccountSchema),
    userService.restorAccount
);
export default router;
