import { type Request, type Response, type NextFunction} from "express"
import { logger} from "../utils/logger"
import { AppError , BadRequestError } from "../utils/errors";

function isInvalidJsonBodyError(err: unknown): boolean {
  return (
    err instanceof SyntaxError &&
    "status" in err &&
    (err as { status?: number }).status === 400 &&
    "body" in err
  );
}

export function errorMiddleware(err : unknown , req : Request , res : Response , next : NextFunction) : void {
    if (res.headersSent) {
        next(err);
        return;
    }
    let normalizedError: unknown = err;
    if (isInvalidJsonBodyError(err)) {
        normalizedError = new BadRequestError("Invalid JSON payload");
    }
    const appError = normalizedError instanceof AppError ? normalizedError : null;
    const statusCode = appError ? appError.statusCode : 500;
    const isOperational = appError ? appError.isOperational : false;
    const clientMessage =
  appError && isOperational ? appError.message : "Internal server error";
    const logMeta = {
        method: req.method,
        path: req.originalUrl,
        userId: res.locals?.userId,
        statusCode,
        isOperational,
        message: normalizedError instanceof Error ? normalizedError.message : String(normalizedError),
        stack: normalizedError instanceof Error ? normalizedError.stack : undefined,
    };
    if (statusCode === 400 || statusCode === 404 || statusCode === 401) {
        logger.warn("Client request warning", logMeta);
    }
     else {
        logger.error("Unhandled request error", logMeta);
    }
    res.status(statusCode).json({error: { message: clientMessage, statusCode,},});
}
