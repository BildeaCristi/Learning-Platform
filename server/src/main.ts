import {NestFactory} from '@nestjs/core';
import {ValidationPipe} from '@nestjs/common';
import {AppModule} from './app.module';
import {TransformInterceptor} from './common/interceptors/transform.interceptor';
import {AllExceptionsFilter} from './common/filters/http-exception.filter';
import {CustomValidationPipe} from './common/pipes/validation.pipe';
import * as cookieParser from 'cookie-parser';
import helmet from 'helmet';
import {ConfigService} from '@nestjs/config';
import * as process from "node:process";

async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    const configService = app.get(ConfigService);

    app.useGlobalInterceptors(new TransformInterceptor());

    app.useGlobalFilters(new AllExceptionsFilter());

    app.useGlobalPipes(
        new CustomValidationPipe(),
        new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
        }),
    );

    app.use(helmet());
    app.use(cookieParser());

    app.enableCors({
        origin: configService.get('CLIENT_URL'),
        credentials: true,
    });

    app.setGlobalPrefix('api');

    const port = configService.get('PORT');
    await app.listen(port);
}

bootstrap();
