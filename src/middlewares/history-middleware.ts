import { type Request, type Response, type NextFunction} from "express"
import { OperationType } from "../history/models/operation-model"
import HistoryService from "../history/service/history-service"
import {logger}  from "../utils/logger";
import { DocumentDetails } from "../documents/models/document-model"

export function createHistoryMiddleware(historyService: HistoryService,operationType: OperationType)
    { return (req : Request , res : Response , next : NextFunction) : void =>{
        const originalJson = res.json.bind(res);
        res.json = ((body: unknown) => {
            const isSuccess = res.statusCode >= 200 && res.statusCode < 300;
            const doc = body as Partial<DocumentDetails> | null;
            if (isSuccess && doc && doc.id && doc.path && doc.author) {
                const user = (res.locals.userId as string) || doc.author;
                void historyService
                    .addOperation(user, doc.id, doc.path, doc.author, operationType)
                    .catch((err: unknown) => {
                        logger.error("Failed to record document operation in history", {
                            operationType,
                            documentId: doc.id,
                            user,
                            error: err,
                        });
                    });
            }
            return originalJson(body);
        }) as Response["json"];
        next();
    }
}