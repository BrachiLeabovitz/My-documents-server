import { Db, MongoClient } from "mongodb";
import config from 'config';
import {logger} from './logger';
import { InternalServerError } from './errors'


export default class DbConn {
    private mongoClient !: MongoClient ;
    private dbUrl ;

    constructor(){
        this.dbUrl = config.get<string>('db.mongo_url');
    }

    private validateConnectionUrl(): void {
        if (!this.dbUrl || typeof this.dbUrl !== 'string' || this.dbUrl.trim() === '') {
            const errorMessage = 'Missing or empty MongoDB connection URL in configuration';
            logger.error(errorMessage, { key: 'db.mongo_url' });
            throw new InternalServerError(errorMessage);
        }

        const isValidPrefix =
        this.dbUrl.startsWith('mongodb://') || this.dbUrl.startsWith('mongodb+srv://');

        if (!isValidPrefix) {
            const errorMessage = 'Invalid MongoDB connection URL format';
            logger.error(errorMessage, { key: 'db.mongo_url' });
            throw new InternalServerError(errorMessage);
        }
    }

    async init() : Promise<void>{
        this.validateConnectionUrl();
        try{
            logger.info('Connecting to MongoDB...');
            this.mongoClient = await MongoClient.connect(this.dbUrl)
            logger.info('MongoDB connected successfully');

            this.mongoClient.on('close', () => {
            logger.warn('MongoDB connection closed');
            });

            this.mongoClient.on('error', (err) => {
            logger.error('MongoDB runtime connection error', { error: err });
            });

        }
        catch(err) {
            logger.error('Failed to connect to MongoDB', { error: err });
            throw new InternalServerError('Database connection failed');
        }
    }

    getDb(name : string) : Db{
        if (!this.mongoClient) {
            const errorMessage = 'Database client is not initialized. Call init() first.';
            logger.error(errorMessage, { dbName: name });
            throw new InternalServerError(errorMessage);
        }
        return this.mongoClient.db(name);
    }

    async terminate() : Promise<void> {
        try {
            if (!this.mongoClient) {
                logger.warn('terminate() called before MongoDB client was initialized');
                return;
            }
            await this.mongoClient.close();
            logger.info('MongoDB connection closed cleanly');
        } 
        catch (err) {
            logger.error('Failed to close MongoDB connection cleanly', { error: err });
            throw new InternalServerError('Failed to close database connection');
        }
    }
}
    
