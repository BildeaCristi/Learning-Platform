import { PipeTransform, Injectable, ArgumentMetadata, BadRequestException } from '@nestjs/common';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';

@Injectable()
export class CustomValidationPipe implements PipeTransform<any> {
  async transform(value: any, { metatype }: ArgumentMetadata) {
    if (!metatype || !this.toValidate(metatype)) {
      return value;
    }
    
    const object = plainToInstance(metatype, value);
    
    const errors = await validate(object);
    
    if (errors.length > 0) {
      const messages = this.getErrorMessages(errors);
      
      throw new BadRequestException(messages);
    }
    
    return value;
  }

  private toValidate(metatype: any): boolean {
    const types: any[] = [String, Boolean, Number, Array, Object];
    return !types.includes(metatype);
  }

  private getErrorMessages(errors: any[]): string[] {
    const result: string[] = [];
    
    errors.forEach(err => {
      const constraints = err.constraints;
      if (constraints) {
        Object.values(constraints).forEach((message: any) => {
          result.push(message);
        });
      }
      
      if (err.children && err.children.length > 0) {
        const nestedErrors = this.getErrorMessages(err.children);
        result.push(...nestedErrors);
      }
    });
    
    return result;
  }
}
