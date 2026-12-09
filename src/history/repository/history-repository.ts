import config from "config"
import DbConn from "../../utils/db"
import { Collection , Filter } from "mongodb";
import {Operation , OperationQuery , OperationType} from "../models/operation-model"
import { logger } from "../../utils/logger";
import { InternalServerError } from "../../utils/errors"
import {DEFAULT_LIMIT , DEFAULT_PAGE ,PaginatedOperations} from "../models/operation-model"
import {escapeRegex} from "../../utils/escapeRegex"


const DB_NAME = config.get<string>("db.name");
const COLLECTION_NAME = config.get<string>("db.collections.history")

export default class HistoryRepository{

    private dbConn : DbConn ;
    private collection : Collection<Operation>
    
    constructor(dbConn : DbConn){
        this.dbConn = dbConn;
        this.collection = this.dbConn.getDb(DB_NAME).collection(COLLECTION_NAME)
    }

    //הוספת פעולה להיסטוריה
    public async addOperation(operation : Operation) : Promise<Operation> {
        logger.debug("About to create operation", {documentId: operation.documentId});
        try {
            await this.collection.insertOne(operation);
            logger.info("operation created", {documentId: operation.documentId});
        }
        catch(err){
            throw new InternalServerError("Failed to create operation")
        }
        return operation;
    }

    //החזרת רשימת פעולות
    public async getAllOperation(query: OperationQuery = {}) : Promise<PaginatedOperations> {
        logger.debug("About to get all operations");
        try{
            const filter : Filter<Operation> = {};
            if (query.pathPrefix && query.pathPrefix.trim() !== "") {
                const escapedPrefix = escapeRegex(query.pathPrefix.trim());
                filter.documentPath = { $regex: `^${escapedPrefix}` };
            }
            if (query.user && query.user.trim() !== "") {
                filter.user = query.user.trim();
            }
            if (query.documentId && query.documentId.trim() !== "") {
                filter.documentId = query.documentId.trim();
            }
            if (query.documentAuthor && query.documentAuthor.trim() !== "") {
                filter.documentAuthor = query.documentAuthor.trim();
            }
            if (query.operationType && query.operationType.trim() !== "") {
                const normalizedType = query.operationType.trim().toUpperCase();
                const allowedTypes: OperationType[] = ['CREATE', 'UPDATE', 'DELETE'];
                if (allowedTypes.includes(normalizedType as OperationType)) {
                     filter.operationType = normalizedType as OperationType;
                }
            }
            const page = query.page && query.page > 0 ? query.page : DEFAULT_PAGE;
            const limit = query.limit && query.limit > 0 ? query.limit : DEFAULT_LIMIT;
            const skip = (page - 1) * limit;
            const [operations, total] = await Promise.all([
                this.collection
                    .find(filter, { projection: { _id: 0 } })
                    .sort({ timestamp: -1 })
                    .skip(skip)
                    .limit(limit)
                    .toArray(),
                    this.collection.countDocuments(filter),
            ]);
            const totalPages = total === 0 ? 0 : Math.ceil(total / limit);
            logger.info(`Get ${operations.length} operations successfully`, { page, limit, total }); 
            return { items: operations , page , limit , total , totalPages };
        }
        catch(err){
            throw new InternalServerError("Failed to get all operations")
        }
    }

    //מחיקת היסטוריה
    public async clearHistory() : Promise<number>{
        logger.debug("About to clear history");
        try{
            const result = await this.collection.deleteMany({});
            logger.info(`Cleared history successfully, deleted ${result.deletedCount} operations`);
            return result.deletedCount;
        }
        catch(err){
            throw new InternalServerError("Failed to clear history")
        }
    }


}