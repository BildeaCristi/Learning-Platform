import { IsString, IsNotEmpty, IsOptional, IsNumber, IsEnum, Min, Max } from 'class-validator';
import { Types } from 'mongoose';

export class CreateEnrollmentDto {
    @IsString()
    @IsNotEmpty()
    courseId: string;
}

export class UpdateEnrollmentDto {
    @IsOptional()
    @IsEnum(['active', 'completed', 'cancelled'])
    status?: string;

    @IsOptional()
    @IsNumber()
    @Min(0)
    @Max(100)
    progress?: number;
}

export class EnrollmentResponseDto {
    _id: string;
    studentId: string;
    courseId: string;
    enrollmentDate: Date;
    totalCost: number;
    priceUnit: string;
    status: string;
    progress: number;
    createdAt: Date;
    updatedAt: Date;
    
    course?: {
        _id: string;
        title: string;
        description: string;
        domain: string;
        startDate: Date;
        endDate: Date;
        sessions: number;
        cost: number;
        priceUnit: string;
        image?: string;
        availableSlots: number;
        language: string;
        professorId: string;
        modules?: any[];
        isActive: boolean;
    };
    
    student?: {
        _id: string;
        name: string;
        email: string;
        preferredLanguage: string;
    };
}

export class StudentEnrollmentsResponseDto {
    enrollments: EnrollmentResponseDto[];
    enrolledCourses: any[];
    progress: Record<string, number>;
    totalCost: number;
    totalEnrollments: number;
} 
