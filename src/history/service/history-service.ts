import HistoryRepository from "../repository/history-repository"
import {Operation , OperationQuery , OperationType , PaginatedOperations} from "../models/operation-model"


export default class HistoryService{

    private HistoryRepository : HistoryRepository;

    constructor(HistoryRepository: HistoryRepository){
        this.HistoryRepository = HistoryRepository;
    }

    //הוספת פעולה להיסטוריה
    public async addOperation(user:string,documentId:string,documentPath:string,documentAuthor:string,operationType : OperationType)
     : Promise<Operation> {
        try{
            const timestamp : Date = new Date();
            const operation : Operation = {user,documentId,documentPath,documentAuthor,timestamp,operationType}
            const newOperation = await this.HistoryRepository.addOperation(operation);
            return newOperation;
        }
        catch(err){
            throw err;
        }
    }

    //החזרת רשימת פעולות
    public async getAllOperation(query: OperationQuery = {}) : Promise<PaginatedOperations> {
        try{
            const paginatedOperations: PaginatedOperations = await this.HistoryRepository.getAllOperation(query);
            return paginatedOperations;
        }
        catch(err){
            throw err;
        }
    }

    //מחיקת היסטוריה
    public async clearHistory() : Promise<number>{
        try{
            const deletedCount : number = await this.HistoryRepository.clearHistory();
            return deletedCount;
        }
        catch(err){
            throw err;
        }
    }
}