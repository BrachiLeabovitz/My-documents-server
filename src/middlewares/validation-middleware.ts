import { type Request, type Response, type NextFunction } from "express"
import {logger}  from "../utils/logger";
import {BadRequestError } from "../utils/errors"
import { OperationType , OperationQuery} from "../history/models/operation-model"

//ולידציה לID של המסמך
export function validateDocumentId(req : Request , res : Response , next : NextFunction) : void{
    const id = req.params.id;
    if (typeof id !== "string" || id == "" || !id.trim()){
        logger.warn("Missing or invalid document id in request params");
        return next (new BadRequestError("Missing or invalid document id in request params"));
    }
    res.locals.DocumentId = id.trim();
    next();
}

//ולידציה ליצירת מסמך
export function validateDocumentCreation(req : Request , res : Response , next : NextFunction) : void{
    if (typeof req.body !== "object" || req.body === null || Array.isArray(req.body)){
        logger.warn("Invalid request body for document creation");
        return next (new BadRequestError("Invalid request body for document creation"));
    }
    const  { path, title, content } = req.body;
    if (typeof path !== "string" || !path.trim()) {
        logger.warn("Missing or invalid path in create document body");
        return next(new BadRequestError("Missing or invalid path"));
    }
    if (typeof title !== "string" || !title.trim()) {
        logger.warn("Missing or invalid title in create document body");
        return next(new BadRequestError("Missing or invalid title"));
    }
    if (typeof content !== "string") {
        logger.warn("Missing or invalid content in create document body");
        return next(new BadRequestError("Missing or invalid content"));
    }
    res.locals.validatedBody = {
        path: path.trim(),
        title: title.trim(),
        content,
    };
    next();
}

//ולידציה לעדכון מסמך
export function validateDocumentUpdation(req : Request , res : Response , next : NextFunction) : void{
    if (typeof req.body !== "object" || req.body === null || Array.isArray(req.body)) {
        logger.warn("Invalid request body for document update");
        return next(new BadRequestError("Invalid request body for document update"));
    }
    const { path, title, content } = req.body;
    const updates: Record<string, unknown> = {};
    if (path !== undefined) {
        if (typeof path !== "string" || !path.trim()) {
            logger.warn("Invalid path in update document body");
            return next(new BadRequestError("Invalid path"));
        }
        updates.path = path.trim();
    }
    if (title !== undefined) {
        if (typeof title !== "string" || !title.trim()) {
            logger.warn("Invalid title in update document body");
            return next(new BadRequestError("Invalid title"));
        }
        updates.title = title.trim();
    }
    if (content !== undefined) {
        if (typeof content !== "string") {
            logger.warn("Invalid content in update document body");
            return next(new BadRequestError("Invalid content"));
        }
        updates.content = content;
    }
    if (Object.keys(updates).length === 0) {
        logger.warn("Empty update document body");
        return next(new BadRequestError("At least one valid field must be provided for update"));
    }
    res.locals.validatedUpdates = updates;
    next();    
}

//ולידציה לשליפת היסטוריה
export function validateHistoryQuery(req : Request , res : Response , next : NextFunction) : void {
    const query: OperationQuery = {};
    const { pathPrefix, user, documentId, documentAuthor, operationType, page, limit } = req.query;
    if (typeof pathPrefix === "string") {
        query.pathPrefix = pathPrefix.trim();
    }
    if (typeof user === "string") {
        query.user = user.trim();
    }
    if (typeof documentId === "string") {
        query.documentId = documentId.trim();
    }
    if (typeof documentAuthor === "string") {
        query.documentAuthor = documentAuthor.trim();
    }
    if (typeof operationType === "string") {
        query.operationType = operationType.trim() as OperationType;
    }
    if (typeof page === "string" && page.trim() !== "") {
        const parsedPage = Number(page);
        if (!Number.isNaN(parsedPage)) {
        query.page = parsedPage;
        }
    }
    if (typeof limit === "string" && limit.trim() !== "") {
        const parsedLimit = Number(limit);
        if (!Number.isNaN(parsedLimit)) {
        query.limit = parsedLimit;
        }
    }
    res.locals.validatedQuery = query;
    next();
}







