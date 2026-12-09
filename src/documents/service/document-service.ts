import { Document , DocumentDetails } from "../models/document-model";
import DocumentRepository from "../repository/document-repository"
import { randomUUID } from "node:crypto";
import  {NotFoundError }  from "../../utils/errors"
import PDFService from "./pdf-service";

export default class DocumentService{

    private DocumentRepository : DocumentRepository;

    constructor(DocumentRepository: DocumentRepository){
        this.DocumentRepository = DocumentRepository;
    }

    //פונקציה להחזרת פרטי מסמך
    private toDocumentDetails(doc : Document) : DocumentDetails {
        const id = doc.id;
        const author = doc.author;
        const path = doc.path
        const title = doc.title
        const result : DocumentDetails = {id ,author ,path ,title };
        return result;
    }

    //יצירת מסמך חדש
    public async createDocument(path:string , title:string , content:string , userId:string) : Promise<DocumentDetails> {
        try {
            const id : string = randomUUID();
            const createdAt : Date= new Date();
            const lastUpdatedAt : Date= new Date();
            const author : string = userId;
            const lastUpdatedBy : string = userId;
            const myDocument : Document = {id ,author ,path ,title ,content ,createdAt ,lastUpdatedAt ,lastUpdatedBy};
            const res : Document  = await this.DocumentRepository.createDocument(myDocument);
            const newDocument = this.toDocumentDetails(res)
            return newDocument;
        }
        catch(err){
            throw err;
        }
    }

    //החזרת מסמכים
    public async getAllDocument(pathPrefix?:string | null,sortBy?:string | null,author?:string | null) : Promise<DocumentDetails[]>{
        try{
            const documents : Document[] = await this.DocumentRepository.getAllDocument(pathPrefix,sortBy,author);
            const documentDetails : DocumentDetails[] = documents.map(doc => this.toDocumentDetails(doc));
            return documentDetails;
        }
        catch(err){
            throw err;
        }
    }

    //קבלת מסמך לפי מזהה
    public async getDocumentById(id : string) : Promise<Document>{
        try{
            const document = await this.DocumentRepository.getDocumentById(id);
            if (document) {
                return document;
            } 
            else {
                throw new NotFoundError("Document not found");
            }
        }
        catch(err){
            throw err;
        }
    }

    //עדכון מסמך
    public async updateDocumentById(id : string , updates: Partial<Document> , userId : string) : Promise<DocumentDetails>{
        try {
            const updatedData: Partial<Document> = {
            ...updates,
            lastUpdatedAt: new Date(),
            lastUpdatedBy: userId,};
            const document = await this.DocumentRepository.updateDocumentById(id , updatedData);
            if (document) {
                const documentDetails = this.toDocumentDetails(document);
                return documentDetails;
            } 
            else {
                throw new NotFoundError("Document not found");
            }
        }
        catch(err){
            throw err;
        }
    }

    //מחיקת מסמך
    public async deleteDocumentById(id : string) : Promise<DocumentDetails>{
        try {
            const document = await this.DocumentRepository.deleteDocumentById(id);
            if (document) {
                const documentDetails = this.toDocumentDetails(document);
                return documentDetails;
            } 
            else {
                throw new NotFoundError("Document not found");
            }
        }
        catch(err){
            throw err;
        }
    } 

    //הורדת מסמך לPDF
    public async downloadDocumentPdf(id: string) : Promise<Buffer>{
        try{
            const document = await this.DocumentRepository.getDocumentById(id)
            if (!document){
                throw new NotFoundError("Document not found");
            }
            const pdfService = new PDFService();
            return await pdfService.downloadDocumentPdf(document);
        }
        catch(err){
            throw err;
        }
    }
}
