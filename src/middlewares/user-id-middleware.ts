import { type Request, type Response, type NextFunction} from "express"
import {logger}  from "../utils/logger";
import {UnauthorizedError } from "../utils/errors"


export function validateUserId(req : Request , res : Response , next : NextFunction) : void{

    const userId = req.header("x-user-id");
    if (!userId || typeof userId !== "string" || userId.trim() === ""){
        logger.warn("Missing or invalid x-user-id header");
        return next (new UnauthorizedError("Missing or invalid x-user-id header"));
    }
    res.locals.userId = userId.trim();
    next();
}


