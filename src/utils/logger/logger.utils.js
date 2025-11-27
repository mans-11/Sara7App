import fs from "node:fs";
import morgan from "morgan";
import path from "node:path";




const __direname = path.resolve();


export function attchRouterWithLogger (app, routerPath, router, logFileName) {
    const logStream = fs.createWriteStream(
        path.join(__direname, "./src/logs", logFileName),
        {flags:"a"}
    );
    app.use(routerPath, morgan("combined", { stream: logStream }), router);

    app.use(routerPath, morgan("dev"), router);
    
}