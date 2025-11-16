import { Module } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { TransportController } from './controllers/transport.controller';
import { DriverController } from './controllers/driver.controller';
import { AuthController } from './controllers/auth.controller';
import { HealthController } from './controllers/health.controller';

import { JwtAuthGuard } from './guards/jwtAuth.guard';
import { JwtStrategy } from './guards/jwt.strategy';

import { GlobalExceptionFilter } from '../../shared/exceptions/httpException.filter';
import { ValidationExceptionFilter } from '../../shared/exceptions/validation.filter';
import { LoggingInterceptor } from './interceptors/logging.interceptor';
import { TransformInterceptor } from './interceptors/transform.interceptor';

import { ApplicationModule } from '../../application/application.module';

import { PrismaModule } from '../database/prisma/prisma.module';
import { LoggingMiddleware } from './middlewares/logging.middleware';
import { RequestIdMiddleware } from './middlewares/requestId.middleware';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: '1h',
        },
      }),
    }),
    ApplicationModule,
    PrismaModule,
  ],
  controllers: [
    TransportController,
    DriverController,
    AuthController,
    HealthController,
  ],
  providers: [
    LoggingMiddleware,
    RequestIdMiddleware,
    JwtStrategy,
    JwtAuthGuard,
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
    {
      provide: APP_FILTER,
      useClass: ValidationExceptionFilter,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },
  ],
})
export class HttpModule {}
