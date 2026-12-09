export interface Document{
    id : string,
    author : string,
    path : string,
    title : string,
    content : string,
    createdAt : Date,
    lastUpdatedAt : Date,
    lastUpdatedBy : string
}

export type DocumentDetails = 
    Pick< Document ,'id' | 'author' | 'path' | 'title'>;