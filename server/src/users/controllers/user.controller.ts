import {Controller, Get, Post, UseGuards, Req, Param, Body} from '@nestjs/common';
import {JwtAuthGuard} from '../../auth/guards/jwt-auth.guard';
import {RolesGuard} from '../../auth/guards/roles.guard';
import {Roles} from '../../auth/decorators/roles.decorator';
import {VentureResponse} from '../../common/response/response';
import {UserService} from '../services/user.service';
import {RequestWithUser} from '../../common/interfaces/request.interface';
import {ParseMongoIdPipe} from '../../common/pipes/parse-mongodb-id.pipe';
import {UserRole} from "../../common/utils/constants";
import {User} from "../schemas/user.schema";
import {
    UserResponseDto,
    UserProfileResponseDto,
    ProfessorDashboardResponseDto,
    StudentDashboardResponseDto
} from '../dto/user-response.dto';
import {Types} from 'mongoose';

@Controller('users')
export class UserController {
    constructor(private readonly userService: UserService) {
    }

    @Get()
    async getAllUsers(): Promise<VentureResponse<UserResponseDto[] | null>> {
        try {
            const users: User[] = await this.userService.findAll();
            const userResponseDtos: UserResponseDto[] = users.map(user => {
                const {password, ...userData} = user.toObject();
                return userData as UserResponseDto;
            });

            return VentureResponse.sendSuccess(userResponseDtos);
        } catch (error) {
            return VentureResponse.sendFailure(`Failed to get users: ${error.message}`);
        }
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.PROFESSOR)
    @Get('professor-dashboard')
    async getProfessorDashboard(@Req() req: RequestWithUser): Promise<VentureResponse<ProfessorDashboardResponseDto | null>> {
        try {
            const userId = req.user.id || req.user._id;
            const user = await this.userService.findById(userId);
            if (!user) {
                return VentureResponse.sendFailure('User not found');
            }

            const {password, ...userData} = user.toObject();
            return VentureResponse.sendSuccess({
                user: {
                    _id: userData._id as Types.ObjectId,
                    name: userData.name,
                    email: userData.email,
                    role: userData.role,
                    createdCourses: userData.createdCourses as Types.ObjectId[],
                }
            });
        } catch (error) {
            return VentureResponse.sendFailure(`Failed to get professor dashboard: ${error.message}`);
        }
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.STUDENT)
    @Get('student-dashboard')
    async getStudentDashboard(@Req() req: RequestWithUser): Promise<VentureResponse<StudentDashboardResponseDto | null>> {
        try {
            const userId = req.user.id || req.user._id;
            const user = await this.userService.findById(userId);
            if (!user) {
                return VentureResponse.sendFailure('User not found');
            }

            const {password, ...userData} = user.toObject();
            return VentureResponse.sendSuccess({
                user: {
                    _id: userData._id as Types.ObjectId,
                    name: userData.name,
                    email: userData.email,
                    role: userData.role,
                    enrolledCourses: userData.enrolledCourses as Types.ObjectId[],
                }
            });
        } catch (error) {
            return VentureResponse.sendFailure(`Failed to get student dashboard: ${error.message}`);
        }
    }

    @UseGuards(JwtAuthGuard)
    @Get(':id')
    async getUserById(@Param('id', ParseMongoIdPipe) id: string): Promise<VentureResponse<UserProfileResponseDto | null>> {
        try {
            const user = await this.userService.findById(id);
            if (!user) {
                return VentureResponse.sendFailure('User not found');
            }

            const {password, ...userData} = user.toObject();

            return VentureResponse.sendSuccess({
                user: userData as UserResponseDto
            });
        } catch (error) {
            return VentureResponse.sendFailure(`Failed to get user: ${error.message}`);
        }
    }

    @UseGuards(JwtAuthGuard)
    @Get('profile')
    async getProfile(@Req() req: RequestWithUser): Promise<VentureResponse<UserProfileResponseDto | null>> {
        try {
            const userId = req.user.id || req.user._id;
            const user = await this.userService.findById(userId);
            if (!user) {
                return VentureResponse.sendFailure('User not found');
            }
            const {password, ...userData} = user.toObject();
            return VentureResponse.sendSuccess({
                user: userData as UserResponseDto
            });
        } catch (error) {
            return VentureResponse.sendFailure(`Failed to get profile: ${error.message}`);
        }
    }
} 
