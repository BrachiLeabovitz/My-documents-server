import  config  from "config";

export type OperationType = 'CREATE' | 'UPDATE' | 'DELETE'

export interface Operation{
    user : string,
    documentId : string,
    documentPath : string,
    documentAuthor : string,
    timestamp : Date,
    operationType : OperationType
}

export interface OperationQuery {
  pathPrefix?: string | null,
  user?: string | null,
  documentId?: string | null,
  documentAuthor?: string | null,
  operationType?: OperationType,
  page?: number,
  limit?: number
}

export const DEFAULT_PAGE = config.get<number>("history.defaultPage");
export const DEFAULT_LIMIT = config.get<number>("history.defaultLimit");

export interface PaginatedOperations {
    items: Operation[];
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}