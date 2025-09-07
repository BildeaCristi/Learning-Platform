import {IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, MinLength} from 'class-validator';
import {UserRole} from "../../common/utils/constants";
import {Types} from 'mongoose';

export class RegisterDto {
    @IsNotEmpty()
    @IsString()
    name: string;

    @IsNotEmpty()
    @IsEmail()
    email: string;

    @IsNotEmpty()
    @IsString()
    @MinLength(6)
    password: string;

    @IsEnum(UserRole)
    @IsNotEmpty()
    role: UserRole;

    @IsOptional()
    @IsString()
    preferredLanguage?: string;

    @IsOptional()
    @IsString()
    profileImage?: string;
}

export class LoginDto {
    @IsNotEmpty()
    @IsEmail()
    email: string;

    @IsNotEmpty()
    @IsString()
    password: string;
}

export class ChangePasswordDto {
    @IsNotEmpty()
    @IsString()
    currentPassword: string;

    @IsNotEmpty()
    @IsString()
    @MinLength(6)
    newPassword: string;
}

export interface UserResponse {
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

export interface RegisterResponse {
    user: UserResponse;
}

export interface LoginResponse {
    accessToken: string;
    user: UserResponse;
}

export interface ProfileResponse {
    user: UserResponse;
} 
