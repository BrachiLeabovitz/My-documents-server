import {Router , type Request, type Response, type NextFunction} from "express"
import DocumentService from "../service/document-service"
import { DocumentDetails , Document } from "../models/document-model";
import {logger}  from "../../utils/logger";
import {validateDocumentId , validateDocumentCreation , validateDocumentUpdation} from "../../middlewares/validation-middleware"
import {createHistoryMiddleware} from "../../middlewares/history-middleware"
import HistoryService from "../../history/service/history-service"

export default class DocumentApi{

    router = Router();
    private DocService : DocumentService;
    private historyService : HistoryService;

    constructor(docService: DocumentService , HistoryService : HistoryService) {
        this.DocService = docService;
        this.historyService = HistoryService;
        this.setRoutes();
    }

    setRoutes(){
        //יצירת מסמך חדש
        this.router.post("/", createHistoryMiddleware(this.historyService , "CREATE") ,  validateDocumentCreation, async (req: Request, res: Response ,next :NextFunction) => {
            try{
                logger.debug("Handling POST /documents");
                const { path, title, content } = res.locals.validatedBody;
                const userId = res.locals.userId as string;
                const result : DocumentDetails = await this.DocService.createDocument(path , title, content , userId)
                res.status(201).json(result);
            }
            catch(err){
                next(err)
            }
        });

        //החזרת כל המסמכים
        this.router.get("/", async (req : Request , res : Response , next : NextFunction) => {
            try{
                logger.debug("Handling GET /documents");
                const pathPrefix = typeof req.query.pathPrefix === "string" ? req.query.pathPrefix : null;
                const sortBy = typeof req.query.sortBy === "string" ? req.query.sortBy : null;
                const author = typeof req.query.author === "string" ? req.query.author : null;
                const result : DocumentDetails[] = await this.DocService.getAllDocument(pathPrefix,sortBy,author);
                res.status(200).json(result);
            }
            catch(err){
                next(err)
            }
        });

        //החזרת מסמך לפי מזהה
        this.router.get("/:id", validateDocumentId, async (req : Request , res : Response , next : NextFunction) => {
            try{
                logger.debug("Handling GET /documents/:id");
                const id = res.locals.DocumentId
                const result : Document = await this.DocService.getDocumentById(id)
                res.status(200).json(result);
            }
            catch(err){
                next(err)
            }
        });

        //עדכון מסמך
        this.router.put("/:id" , createHistoryMiddleware(this.historyService , "UPDATE"),  validateDocumentId , validateDocumentUpdation,async (req : Request , res : Response , next : NextFunction) => {
            try{
                logger.debug("Handling PUT /documents/:id");
                const id = res.locals.DocumentId
                const updates = res.locals.validatedUpdates as Partial<Document>;
                const userId = res.locals.userId as string;
                const result : DocumentDetails = await this.DocService.updateDocumentById(id , updates , userId)
                res.status(200).json(result);
            }
            catch(err){
                next(err)
            }
        });

        //מחיקת מסמך
        this.router.delete("/:id", createHistoryMiddleware(this.historyService , "DELETE") , validateDocumentId, async (req : Request , res : Response , next : NextFunction) => {
            try {
                logger.debug("Handling DELETE /documents/:id");
                const id = res.locals.DocumentId
                const result : DocumentDetails = await this.DocService.deleteDocumentById(id)
                res.status(200).json(result);
            }
            catch(err){
                next(err)
            }
        });

        //הורדת המסמך לקובץ PDF
        this.router.get("/:id/pdf", validateDocumentId, async (req : Request , res : Response , next : NextFunction) => {
            try{
                logger.debug("Handling Download /documents/:id/pdf");
                const id = res.locals.DocumentId
                const result : Buffer = await this.DocService.downloadDocumentPdf(id);
                res.status(200).setHeader("Content-Type", "application/pdf")
                    .setHeader("Content-Disposition", `attachment; filename="document-${id}.pdf"`).send(result);
            }
            catch(err){
                next(err)
            }
        });
    }
}