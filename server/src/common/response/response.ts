export class VentureResponse<T = unknown> {
    isSuccess: boolean;
    data?: T | null;
    errors?: string[] | null;

    private constructor(
        isSuccess: boolean,
        data?: T | null,
        errors?: string[] | null,
    ) {
        this.isSuccess = isSuccess;
        this.data = data;
        this.errors = errors;
    }

    static sendSuccess<T = unknown>(data: T): VentureResponse<T> {
        return new VentureResponse<T>(true, data);
    }

    static sendFailure(errors: string[] | string): VentureResponse<null> {
        const errs = Array.isArray(errors) ? errors : [errors];
        return new VentureResponse<null>(false, null, errs);
    }
}
