import * as dbService from "../../db/dbService.js";
import userModel from "../../db/models/user.model.js";
import MessageModel from "../../db/models/message.model.js";
import { successResponse } from "../../utils/successResponse.utils.js";

export const sendMessage = async (req, res, next) => {
  const { content } = req.body;
  const { receiverId } = req.params;
  const user = await dbService.findById({
    model: userModel,
    id: receiverId,
  });
  if (!user) return next(new Error("Reciver Not Found", { cause: 404 }));
  const message = await dbService.create({
    model: MessageModel,
    data: [
      {
        content,
        receiverId: user._id,
      },
    ],
  });
  return successResponse({
    res,
    statusCode: 201,
    message: "message sent successfully",
    data: { message },
  });
};

export const getMessage = async (req, res, next) => {
  const messages = await dbService.find({
    model: MessageModel,
    populate: [
      {
        path: "receiverId",
        select: "firstName lastName email gender -_id",
      },
    ],
  });

  return successResponse({
    res,
    statusCode: 201,
    message: "Message Fetched Successfully",
    data: { messages },
  });
};
