import DbConn from "../../utils/db"
import  config  from "config";
import { Document } from "../models/document-model";
import { Collection , Filter  } from "mongodb";
import { logger } from "../../utils/logger";
import { InternalServerError } from "../../utils/errors"
import {escapeRegex} from "../../utils/escapeRegex"

const DB_NAME = config.get<string>("db.name");
const COLLECTION_NAME = config.get<string>("db.collections.documents")

export default class DocumentRepository{
    private dbConn : DbConn ;
    private collection : Collection<Document>

    constructor(dbConn : DbConn){
        this.dbConn = dbConn;
        this.collection = this.dbConn.getDb(DB_NAME).collection(COLLECTION_NAME)
    }

    //יצירת מסמך חדש
    public async createDocument(document : Document) : Promise<Document> {
        logger.debug("About to create document", {documentTitle: document.title});
        try {
            await this.collection.insertOne(document);
            logger.info("Document created", {documentTitle: document.title});
        }
        catch(err){
            throw new InternalServerError("Failed to create document")
        }
        return document;
    }

    //החזרת רשימת מסמכים
    public async getAllDocument(pathPrefix?:string | null,sortBy?:string | null,author?:string | null) : Promise<Document[]> {
        logger.debug("About to get all documents");
        try{
            const filter : Filter<Document> = {};
            if (author && author.trim() !== ''){
                filter.author = author.trim();
            }
            if (pathPrefix && pathPrefix.trim() !== "") {
                const escapedPrefix = escapeRegex(pathPrefix.trim());
                filter.path = { $regex: `^${escapedPrefix}` };
            }
            const sort : Record<string, 1 | -1> = {};
            const allowedSortFields: Array<keyof Document> = 
            ['id', 'author', 'path', 'title', 'content', 'createdAt', 'lastUpdatedAt', 'lastUpdatedBy'];
            if (sortBy && sortBy.trim() !== ''){
                const trimmedSort = sortBy.trim();
                const isDescending = trimmedSort.startsWith('-');
                const direction = isDescending ? -1 : 1;
                const field = (isDescending ? trimmedSort.slice(1) : trimmedSort) as keyof Document;
                if (allowedSortFields.includes(field)){
                    sort[field] = direction;
                }
            }
            const documents = await this.collection.find(filter).sort(sort).toArray();
            logger.info(`Get ${documents.length} documents successfully`);
            return documents;
        }
        catch(err){
            throw new InternalServerError("Failed to get all documents")
        }
    }

    //קבלת מסמך לפי מזהה
    public async getDocumentById(id : string) : Promise<Document | null>{
        logger.debug("About to get document by id ",{id});
        try {
            const document = await this.collection.findOne({id} , { projection: { _id: 0 } });
            if (document){
                logger.info("Document found by id", {id});
            }
            else {
                logger.warn("Document not found by id", {id});
            }
            return document;
        }
        catch(err){
            throw new InternalServerError("Failed to get document by id")
        }
    }

    //עדכון מסמך
    public async updateDocumentById(id : string , updates: Partial<Document>) : Promise<Document | null>{
        logger.debug("About to update document by id ",{id});
        try {
            const updateResult = await this.collection.findOneAndUpdate({id} ,{$set: updates}, {returnDocument: "after"})
            if (updateResult){
                logger.info("Document updated by id", {id});
            }
            else {
                logger.warn("Document not found by id", {id})
            }
            return updateResult;
        }
        catch(err){
            throw new InternalServerError("Failed to update document by id")
        }
    }

    //מחיקת מסמך
    public async deleteDocumentById(id : string) : Promise<Document | null>{
        logger.debug("About to delete document by id ",{id});
        try {
            const deleteDocumen = await this.collection.findOneAndDelete({id})
            if (deleteDocumen){
                logger.info("Document deleted by id", {id});
            }
            else{
                logger.warn("Document not found by id", {id});
            }
            return deleteDocumen;
        }
        catch(err){
            throw new InternalServerError("Failed to delete document by id")
        }
    }
}




