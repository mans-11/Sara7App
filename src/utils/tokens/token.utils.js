import jwt from "jsonwebtoken";
import { roleEnum } from "../../db/models/user.model.js";
import { v4 as uuid } from "uuid";
export const signatureEnum = {
    ADMIN: "ADMIN",
    USER:"USER",
}

export const generateToken = ({
    payload,
    secretKey = process.env.TOKEN_ACCESS_SECERT,
    options = { expiresIn: process.env.TOKEN_ACCESS_EXPIRE_IN },
}) => {
    return jwt.sign(payload, secretKey, options)
};


export const verifyToken

 = ({
    token,
    secretKey = process.env.TOKEN_ACCESS_SECERT }) => {
    return jwt.verify(token, secretKey);
};

export const getSignature = async ({ signatureLevel = signatureEnum.USER }) => {
    let signatures = { accessSignature: undefined, refreshSignature: undefined };

    switch (signatureLevel) {
        case signatureEnum.ADMIN:
            signatures.accessSignature = process.env.TOKEN_ACCESS_ADMIN_SECERT;
            signatures.refreshSignature = process.env.TOKEN_REFRESH_ADMIN_SECERT;
            break;

        default:
            signatures.accessSignature = process.env.TOKEN_ACCESS_USER_SECERT;
            signatures.refreshSignature = process.env.TOKEN_REFRESH_USER_SECERT;
            break;
    }

    return signatures;
};


export const getNewLoginCredentials = async (user) => {
    const signatures = await getSignature({
        signatureLevel:
            user.role != roleEnum.USER ? signatureEnum.ADMIN : signatureEnum.USER
    });

    const jwtid = uuid();

    const accessToken = generateToken({
        payload: { id: user._id, email: user.email },
        secretKey: signatures.accessSignature,
        options: {
            expiresIn: Number(process.env.TOKEN_ACCESS_EXPIRE_IN),
            jwtid,
        },
    });

    const refreshToken = generateToken({
        payload: { id: user._id, email: user.email },
        secretKey: signatures.refreshSignature, 
        options: {
            expiresIn: Number(process.env.REFRESH_TOKEN_EXPIRE_IN),
            jwtid,
        },
    });

    return { accessToken, refreshToken };
};
