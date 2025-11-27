import { getSignature, verifyToken } from "../utils/tokens/token.utils.js";
import TokenModel from "../db/models/token.model.js";
import * as dbService from "../db/dbService.js";
import userModel from "../db/models/user.model.js";


export const tokenTypeEnum = {
  ACCESS: "ACCESS",
  REFRESH: "REFRESH",
};

const decodedToken = async ({
  authorization,
  tokenType = tokenTypeEnum.ACCESS,
  next
} = {}) => {

  
  const [Bearer, token] = authorization?.split(" ") || [];

  if (!Bearer || !token) {
    return next(new Error("Invalid Token", { cause: 400 }));
  }

  let signatures = await getSignature({ signatureLevel: Bearer });

  
  const decoded = verifyToken
({
    token,
    secretKey: tokenType === tokenTypeEnum.ACCESS
      ? signatures.accessSignature
      : signatures.refreshSignature  
  });

  if (!decoded.jti) return next(new Error("Invalid Token", { cause: 401 }));

  const revokedToken = await dbService.findOne({
    model: TokenModel,
    filter: { jwtid: decoded.jti },
  });

  if (revokedToken) return next(new Error("Token is revoked", { cause: 401 }));

  const user = await dbService.findById({
    model:userModel,
    id: decoded.id,
  });

  if (!user) return next(new Error("Not a Registered Account ", { cause: 404 }));

  return { user, decoded };
};




export const authentication = ({ tokenType = tokenTypeEnum.ACCESS } = {}) => {
  return async (req, res, next) => {
    const { user, decoded } = (await decodedToken({
      authorization: req.headers.authorization,
      tokenType,
      next,
    })) || {};
    req.user = user;
    req.decoded = decoded;
    return next();
  };
};

export const authorization = ({ accessRoles = [] } = {}) => {
  return (req, res, next) => {
    
    if (!accessRoles.includes(req.user.role)) {
      return next(new Error("Unauthorized Access", { cause: 403 }));
    };
    return next();
  };
};