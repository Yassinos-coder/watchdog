import { utilities as nestWinstonUtilities } from 'nest-winston';
import { format, LoggerOptions, transports } from 'winston';
import { LogFormatUtils } from '../utils/log-format.utils';

const APP_NAME = 'Watchdog';
const SILENT_LEVEL = 'silent';

const dropStartupNoise = format((info) => (LogFormatUtils.isStartupNoise(info) ? false : info));
const flattenStack = format((info) => LogFormatUtils.flattenStack(info));

export class LoggerOptionsFactory {
  static fromEnvironment(env: NodeJS.ProcessEnv = process.env): LoggerOptions {
    const isProduction = env.NODE_ENV === 'production';
    const requestedLevel = env.LOG_LEVEL?.toLowerCase() || (isProduction ? 'info' : 'debug');
    const silent = requestedLevel === SILENT_LEVEL;

    return {
      level: silent ? 'error' : requestedLevel,
      silent,
      transports: [
        new transports.Console({
          format: isProduction
            ? format.combine(
                ...(requestedLevel === 'debug' ? [] : [dropStartupNoise()]),
                format.timestamp(),
                format.errors({ stack: true }),
                flattenStack(),
                format.json(),
              )
            : format.combine(
                format.timestamp(),
                format.errors({ stack: true }),
                nestWinstonUtilities.format.nestLike(APP_NAME, { colors: true, prettyPrint: true }),
              ),
        }),
      ],
    };
  }
}
