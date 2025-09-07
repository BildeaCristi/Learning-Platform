import {
    Injectable,
    NestInterceptor,
    ExecutionContext,
    CallHandler,
} from '@nestjs/common';
import {Observable} from 'rxjs';
import {map} from 'rxjs';
import { VentureResponse } from '../response/response';

@Injectable()
export class TransformInterceptor<T>
    implements NestInterceptor<T, VentureResponse<T>> {
    intercept(
        _context: ExecutionContext,
        next: CallHandler,
    ): Observable<VentureResponse<T>> {
        return next.handle().pipe(
            map((data: unknown): VentureResponse<T> => {
                if (data instanceof VentureResponse) {
                    return data;
                }
                return VentureResponse.sendSuccess<T>(data as T);
            }),
        );
    }
}
