import { UserRole } from '../../common/utils/constants';
import { Types } from 'mongoose';

export class UserResponseDto {
    _id: Types.ObjectId | string;
    name: string;
    email: string;
    role: UserRole;
    preferredLanguage?: string;
    profileImage?: string;
    enrolledCourses?: Types.ObjectId[] | string[];
    createdCourses?: Types.ObjectId[] | string[];
    createdAt?: Date;
    updatedAt?: Date;
}

export class UserProfileResponseDto {
    user: UserResponseDto;
}

export class ProfessorDashboardResponseDto {
    user: {
        _id: Types.ObjectId | string;
        name: string;
        email: string;
        role: UserRole;
        createdCourses: Types.ObjectId[] | string[];
    };
}

export class StudentDashboardResponseDto {
    user: {
        _id: Types.ObjectId | string;
        name: string;
        email: string;
        role: UserRole;
        enrolledCourses: Types.ObjectId[] | string[];
    };
} 
