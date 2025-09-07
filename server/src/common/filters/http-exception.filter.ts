import {
    ExceptionFilter,
    Catch,
    ArgumentsHost,
    HttpException,
    HttpStatus,
    Logger,
} from '@nestjs/common';
import {Request, Response} from 'express';
import {VentureResponse} from '../response/response';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
    private readonly logger = new Logger(AllExceptionsFilter.name);

    catch(exception: unknown, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();
        const request = ctx.getRequest<Request>();

        let status = HttpStatus.INTERNAL_SERVER_ERROR;
        let errorMessage = 'Internal server error';

        if (exception instanceof HttpException) {
            status = exception.getStatus();
            const exceptionResponse = exception.getResponse();

            if (typeof exceptionResponse === 'string') {
                errorMessage = exceptionResponse;
            } else if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
                const responseObj = exceptionResponse as Record<string, any>;
                errorMessage =
                    responseObj.message ||
                    (Array.isArray(responseObj.message) ? responseObj.message[0] : errorMessage);
            }
        } else if (exception instanceof Error) {
            errorMessage = exception.message;
        }

        this.logger.error(
            `Error processing ${request.method} ${request.url}: ${errorMessage}`,
            exception instanceof Error ? exception.stack : '',
        );

        response
            .status(status)
            .json(VentureResponse.sendFailure(errorMessage));
    }
} 
