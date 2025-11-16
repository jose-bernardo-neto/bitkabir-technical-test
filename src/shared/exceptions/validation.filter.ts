/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';

@Catch(BadRequestException)
export class ValidationExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ValidationExceptionFilter.name);

  catch(exception: BadRequestException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const status = exception.getStatus();
    const exceptionResponse: any = exception.getResponse();

    // Formatar erros de validação
    let errors: any[] = [];

    if (exceptionResponse.message && Array.isArray(exceptionResponse.message)) {
      errors = exceptionResponse.message.map((msg: string) => {
        const [field, ...constraints] = msg.split(' ');
        return {
          field,
          message: constraints.join(' '),
        };
      });
    }

    const errorResponse = {
      statusCode: status,
      timestamp: new Date().toISOString(),
      message: 'Validation failed',
      errors,
    };

    this.logger.warn(`Validation error: ${JSON.stringify(errors)}`);

    response.status(status).json(errorResponse);
  }
}
