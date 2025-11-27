import connectDB from "./db/connection.js";
import authRouter from "./modules/auth/auth.conteoller.js";
import messageRouter from "./modules/message/message.conteoller.js";
import userRouter from "./modules/user/user.conteoller.js";
import { golabalErrorHandler } from "./utils/errorHandler.utils.js";
import path from "node:path"
import cors from "cors";
import helmet from "helmet";
import { attchRouterWithLogger } from "./utils/logger/logger.utils.js";
import { corsOption } from "./utils/cors/cors.util.js";
import rateLimit from "express-rate-limit";


const bootstrap = async (app, express) => {
    app.use(express.json());

    app.use(cors(corsOption()));

    app.use(helmet());

    const limiter = rateLimit({
        windowMs: 5 * 60 * 1000,
        limit: 5,
        message: {
            statuscode: 429,
            message: "to many requests, please try later",
        },
        legacyHeaders: true,
    });
    app.use(limiter);

    await connectDB();

    attchRouterWithLogger(app, '/api/v1/auth', authRouter, "auth.log");
    
    attchRouterWithLogger(app, '/api/v1/message', messageRouter, "messages.log");

    attchRouterWithLogger(app, '/api/v1/user', userRouter, "users.log");
    
    app.get("/test", (req, res) => {
         return res.status(200).json({ message: "Done" });        
    });
    
    app.use('/upload', express.static(path.resolve("./src/upload")));

    app.use('/api/v1/auth', authRouter);

    app.use('/api/v1/message', messageRouter);

    app.use('/api/v1/user', userRouter);
    
    app.all('/*dummy', (req, res) => {
        return res.status(404).json({ message: "Not found handler!!!!!!!!" });
    });
    app.use(golabalErrorHandler);

};
export default bootstrap;