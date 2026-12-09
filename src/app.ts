import express from 'express';
import path from 'node:path';
import DbConn from './utils/db';
import { validateUserId } from "./middlewares/user-id-middleware"
import HistoryRepository from "./history/repository/history-repository"
import DocumentRepository from "./documents/repository/document-repository"
import DocumentService from "./documents/service/document-service"
import HistoryService from './history/service/history-service';
import DocumentApi from "./documents/api/document-api"
import HistoryApi from "./history/api/history-api"
import {errorMiddleware } from "./middlewares/error-middleware"
import {logger} from "./utils/logger"
import  config from "config"
import { type Request, type Response, type NextFunction } from "express";
import { NotFoundError } from "./utils/errors";


async function App() : Promise<void> {

    const dbConn = new DbConn();
    await dbConn.init();

    const app = express();

    app.use(express.json())
    app.use(express.static(path.resolve(process.cwd(), 'fronted')));
    app.use(validateUserId);

    const documentRepository = new DocumentRepository(dbConn)
    const historyRepository = new HistoryRepository(dbConn)
    const documentService = new DocumentService(documentRepository);
    const historyService = new HistoryService(historyRepository);
    const documentApi = new DocumentApi(documentService , historyService );
    const historyApi = new HistoryApi(historyService);

    app.use("/api/documents" , documentApi.router);
    app.use("/api/history" , historyApi.router);
    app.use((req: Request, _res: Response, next: NextFunction) => {
        next(new NotFoundError(`Route not found: ${req.method} ${req.originalUrl}`));
    });
    app.use(errorMiddleware);

    const PORT = config.get<number>('server.port');
    const HOST = config.get<string>('server.host');

    app.listen(PORT , HOST, () => {
            logger.info(`Listening on: http://${HOST}:${PORT}`);
    }); 
}
App().catch((err : unknown) =>{
    logger.error("Failed to start application", { error: err });
    process.exit(1);
});