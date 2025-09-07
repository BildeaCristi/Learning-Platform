import { IsString, IsNumber, IsDate, IsOptional, IsBoolean, IsArray, ValidateNested, IsMongoId, Min, IsISO8601, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { Types } from 'mongoose';

export class LessonDto {
    @IsString()
    title: string;

    @IsString()
    duration: string;
}

export class ModuleDto {
    @IsString()
    title: string;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => LessonDto)
    lessons: LessonDto[];
}

export class CreateCourseDto {
    @IsString()
    title: string;

    @IsString()
    description: string;

    @IsString()
    domain: string;

    @IsISO8601()
    startDate: string;

    @IsISO8601()
    endDate: string;

    @IsNumber()
    @Min(1)
    sessions: number;

    @IsNumber()
    @Min(0)
    cost: number;

    @IsOptional()
    @IsString()
    priceUnit?: string;

    @IsOptional()
    @IsString()
    image?: string;

    @IsNumber()
    @Min(0)
    availableSlots: number;

    @IsString()
    language: string;

    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => ModuleDto)
    modules?: ModuleDto[];
}

export class UpdateCourseDto {
    @IsOptional()
    @IsString()
    title?: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @IsString()
    domain?: string;

    @IsOptional()
    @IsISO8601()
    startDate?: string;

    @IsOptional()
    @IsISO8601()
    endDate?: string;

    @IsOptional()
    @IsNumber()
    @Min(1)
    sessions?: number;

    @IsOptional()
    @IsNumber()
    @Min(0)
    cost?: number;

    @IsOptional()
    @IsString()
    priceUnit?: string;

    @IsOptional()
    @IsString()
    image?: string;

    @IsOptional()
    @IsNumber()
    @Min(0)
    availableSlots?: number;

    @IsOptional()
    @IsString()
    language?: string;

    @IsOptional()
    @IsBoolean()
    isActive?: boolean;

    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => ModuleDto)
    modules?: ModuleDto[];
}

export class CourseResponseDto {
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
    studentsEnrolled: string[];
    modules?: ModuleDto[];
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export class CourseListResponseDto {
    courses: CourseResponseDto[];
    total: number;
    totalPages: number;
    currentPage: number;
    limit: number;
}

export class CourseFilterDto {
    @IsOptional()
    @IsString()
    search?: string;

    @IsOptional()
    @IsISO8601()
    startDate?: string;

    @IsOptional()
    @IsISO8601()
    endDate?: string;

    @IsOptional()
    @IsString()
    domain?: string;

    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    domains?: string[];

    @IsOptional()
    @IsString()
    language?: string;

    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    languages?: string[];

    @IsOptional()
    @IsString()
    status?: string; // 'available', 'full', 'started', 'inactive', 'few-spots'

    @IsOptional()
    @IsString()
    sessions?: string; // 'short', 'medium', 'extended'

    @IsOptional()
    @IsString()
    availability?: string; // 'limited', 'good', 'high'

    @IsOptional()
    @IsNumber()
    @Min(0)
    @Type(() => Number)
    minPrice?: number;

    @IsOptional()
    @IsNumber()
    @Min(0)
    @Type(() => Number)
    maxPrice?: number;

    @IsOptional()
    @IsString()
    sortBy?: string; // 'newest', 'oldest', 'price-low', 'price-high', 'title', 'sessions'

    @IsOptional()
    @IsString()
    sortOrder?: string; // 'asc', 'desc'

    @IsOptional()
    @IsNumber()
    @Min(1)
    @Type(() => Number)
    page?: number = 1;

    @IsOptional()
    @IsNumber()
    @Min(1)
    @Type(() => Number)
    limit?: number = 10;

    @IsOptional()
    @IsString()
    preferredLanguage?: string;

    @IsOptional()
    @IsBoolean()
    @Type(() => Boolean)
    isActive?: boolean = true;
} 
