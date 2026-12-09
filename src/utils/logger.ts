import {createLogger, transports , format } from "winston";
import config from "config";

const logLevel = config.get<string>('log.level') ;

const logFormat = format.combine(
    format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    format.errors({ stack: true }),
    format.json()
);

export const logger = createLogger({
  level: logLevel,
  format: logFormat,
  transports: new transports.Console()
});
