import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HttpModule } from './infrastructure/http/http.module';
import { PrismaModule } from './infrastructure/database/prisma/prisma.module';
import { LoggingMiddleware } from './infrastructure/http/middlewares/logging.middleware';
import { RequestIdMiddleware } from './infrastructure/http/middlewares/requestId.middleware';
import { ApplicationModule } from './application/application.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    HttpModule,
    PrismaModule,
    ApplicationModule,
  ],
  providers: [LoggingMiddleware, RequestIdMiddleware],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware, LoggingMiddleware).forRoutes('*');
  }
}
