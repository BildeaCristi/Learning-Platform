import { Body, Controller, Delete, Get, Param, Post, UseGuards, Req, Put } from '@nestjs/common';
import { EnrollmentService } from '../services/enrollment.service';
import { CreateEnrollmentDto, UpdateEnrollmentDto } from '../dto/enrollment.dto';
import { VentureResponse } from '../../common/response/response';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { UserRole } from '../../common/utils/constants';
import { RequestWithUser } from '../../common/interfaces/request.interface';

@Controller('enrollments')
export class EnrollmentController {
    constructor(private readonly enrollmentService: EnrollmentService) {}

    @Post()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.STUDENT)
    async enrollInCourse(
        @Req() req: RequestWithUser,
        @Body() createEnrollmentDto: CreateEnrollmentDto
    ): Promise<VentureResponse<any>> {
        try {
            const studentId = req.user.id || req.user._id;
            const enrollment = await this.enrollmentService.enrollStudent(studentId, createEnrollmentDto.courseId);
            
            return VentureResponse.sendSuccess(enrollment);
        } catch (error) {
            return VentureResponse.sendFailure(`Failed to enroll in course: ${error.message}`);
        }
    }

    @Get('student')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.STUDENT)
    async getStudentEnrollments(@Req() req: RequestWithUser): Promise<VentureResponse<any>> {
        try {
            const studentId = req.user.id || req.user._id;
            const enrollments = await this.enrollmentService.getStudentEnrollments(studentId);
            
            return VentureResponse.sendSuccess(enrollments);
        } catch (error) {
            return VentureResponse.sendFailure(`Failed to get enrollments: ${error.message}`);
        }
    }

    @Get('student/upcoming-sessions')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.STUDENT)
    async getUpcomingSessions(@Req() req: RequestWithUser): Promise<VentureResponse<any>> {
        try {
            const studentId = req.user.id || req.user._id;
            const sessions = await this.enrollmentService.getUpcomingSessions(studentId, 7);
            
            return VentureResponse.sendSuccess(sessions);
        } catch (error) {
            return VentureResponse.sendFailure(`Failed to get upcoming sessions: ${error.message}`);
        }
    }

    @Get('course/:courseId')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.PROFESSOR)
    async getCourseEnrollments(@Param('courseId') courseId: string): Promise<VentureResponse<any>> {
        try {
            const enrollments = await this.enrollmentService.getCourseEnrollments(courseId);
            
            return VentureResponse.sendSuccess(enrollments);
        } catch (error) {
            return VentureResponse.sendFailure(`Failed to get course enrollments: ${error.message}`);
        }
    }

    @Delete(':courseId')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.STUDENT)
    async unenrollFromCourse(
        @Req() req: RequestWithUser,
        @Param('courseId') courseId: string
    ): Promise<VentureResponse<any>> {
        try {
            const studentId = req.user.id || req.user._id;
            const success = await this.enrollmentService.unenrollStudent(studentId, courseId);
            
            if (success) {
                return VentureResponse.sendSuccess({ message: 'Successfully unenrolled from course' });
            } else {
                return VentureResponse.sendFailure('Failed to unenroll from course');
            }
        } catch (error) {
            return VentureResponse.sendFailure(`Failed to unenroll: ${error.message}`);
        }
    }

    @Put('progress/:courseId')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.STUDENT)
    async updateProgress(
        @Req() req: RequestWithUser,
        @Param('courseId') courseId: string,
        @Body() updateDto: { progress: number }
    ): Promise<VentureResponse<any>> {
        try {
            const studentId = req.user.id || req.user._id;
            const enrollment = await this.enrollmentService.updateProgress(studentId, courseId, updateDto.progress);
            
            return VentureResponse.sendSuccess(enrollment);
        } catch (error) {
            return VentureResponse.sendFailure(`Failed to update progress: ${error.message}`);
        }
    }

    @Get('availability/:courseId')
    @UseGuards(JwtAuthGuard)
    async checkCourseAvailability(
        @Req() req: RequestWithUser,
        @Param('courseId') courseId: string
    ): Promise<VentureResponse<any>> {
        try {
            const studentId = req.user.role === UserRole.STUDENT ? (req.user.id || req.user._id) : undefined;
            const availability = await this.enrollmentService.checkCourseAvailability(courseId, studentId);
            
            return VentureResponse.sendSuccess(availability);
        } catch (error) {
            return VentureResponse.sendFailure(`Failed to check availability: ${error.message}`);
        }
    }

    @Get('professor/statistics/:courseId')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.PROFESSOR)
    async getCourseEnrollmentStatistics(
        @Param('courseId') courseId: string
    ): Promise<VentureResponse<any>> {
        try {
            const statistics = await this.enrollmentService.getCourseEnrollmentStatistics(courseId);
            
            return VentureResponse.sendSuccess(statistics);
        } catch (error) {
            return VentureResponse.sendFailure(`Failed to get enrollment statistics: ${error.message}`);
        }
    }

    @Get('professor/calendar/:courseId')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.PROFESSOR)
    async getCourseEnrollmentCalendar(
        @Param('courseId') courseId: string
    ): Promise<VentureResponse<any>> {
        try {
            const calendarData = await this.enrollmentService.getCourseEnrollmentCalendar(courseId);
            
            return VentureResponse.sendSuccess(calendarData);
        } catch (error) {
            return VentureResponse.sendFailure(`Failed to get enrollment calendar: ${error.message}`);
        }
    }

    @Get('professor/overview')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.PROFESSOR)
    async getProfessorEnrollmentOverview(
        @Req() req: RequestWithUser
    ): Promise<VentureResponse<any>> {
        try {
            const professorId = req.user.id || req.user._id;
            const overview = await this.enrollmentService.getProfessorEnrollmentOverview(professorId);
            
            return VentureResponse.sendSuccess(overview);
        } catch (error) {
            return VentureResponse.sendFailure(`Failed to get professor enrollment overview: ${error.message}`);
        }
    }
} 
