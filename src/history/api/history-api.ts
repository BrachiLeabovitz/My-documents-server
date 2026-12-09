import {Router , type Request, type Response, type NextFunction} from "express"
import HistoryService from "../service/history-service"
import {logger}  from "../../utils/logger";
import { validateHistoryQuery} from "../../middlewares/validation-middleware"
import {OperationQuery} from "../models/operation-model"


export default class HistoryApi{

    router = Router();
        private HistoryService : HistoryService;
    
        constructor(HistoryService: HistoryService) {
            this.HistoryService = HistoryService;
            this.setRoutes();
        }
    
        setRoutes(){

            //החזרת רשימת פעולות
            this.router.get("/", validateHistoryQuery ,async (req : Request , res : Response , next : NextFunction) => {
                try{
                    logger.debug("Handling GET /history");
                    const query = res.locals.validatedQuery as OperationQuery;
                    const result = await this.HistoryService.getAllOperation(query);
                    res.status(200).json(result);
                }
                catch(err){
                    next(err)
                }
            });

            //מחיקת היסטוריה
            this.router.delete("/" , async (req : Request , res : Response, next : NextFunction) =>{
                try {
                    logger.debug("Handling DELETE /history");
                    const result = await this.HistoryService.clearHistory();
                    res.status(200).json({ deletedCount: result });
                }
                catch(err){
                    next(err)
                }
            });
        }
}