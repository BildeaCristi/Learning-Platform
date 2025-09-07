import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards, Req, Query } from '@nestjs/common';
import { CourseService } from '../services/course.service';
import { CreateCourseDto, UpdateCourseDto, CourseFilterDto } from '../dto/course.dto';
import { VentureResponse } from '../../common/response/response';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { UserRole } from '../../common/utils/constants';
import { RequestWithUser } from '../../common/interfaces/request.interface';

@Controller('courses')
export class CourseController {
    constructor(private readonly courseService: CourseService) {}

    @Get()
    async getAllCourses(@Query() filterDto: CourseFilterDto): Promise<VentureResponse<any>> {
        try {
            if (filterDto.isActive === undefined) {
                filterDto.isActive = true;
            }
            
            const result = await this.courseService.findFiltered(filterDto);
            return VentureResponse.sendSuccess(result);
        } catch (error) {
            return VentureResponse.sendFailure(`Failed to get courses: ${error.message}`);
        }
    }

    @Get(':id')
    async getCourseById(@Param('id') id: string): Promise<VentureResponse<any>> {
        try {
            const course = await this.courseService.findById(id);
            
            if (!course) {
                return VentureResponse.sendFailure('Course not found');
            }
            
            return VentureResponse.sendSuccess(course);
        } catch (error) {
            return VentureResponse.sendFailure(`Failed to get course: ${error.message}`);
        }
    }

    @Post()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.PROFESSOR)
    async createCourse(
        @Req() req: RequestWithUser,
        @Body() createCourseDto: CreateCourseDto
    ): Promise<VentureResponse<any>> {
        try {
            const professorId = req.user.id || req.user._id;
            const newCourse = await this.courseService.create(professorId, createCourseDto);
            
            return VentureResponse.sendSuccess(newCourse);
        } catch (error) {
            return VentureResponse.sendFailure(`Failed to create course: ${error.message}`);
        }
    }

    @Put(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.PROFESSOR)
    async updateCourse(
        @Req() req: RequestWithUser,
        @Param('id') id: string,
        @Body() updateCourseDto: UpdateCourseDto
    ): Promise<VentureResponse<any>> {
        try {
            const course = await this.courseService.findById(id);
            if (!course) {
                return VentureResponse.sendFailure('Course not found');
            }
            
            const professorId = req.user.id || req.user._id;
            if (course.professorId !== professorId) {
                return VentureResponse.sendFailure('You do not have permission to update this course');
            }
            
            const updatedCourse = await this.courseService.update(id, updateCourseDto);
            
            return VentureResponse.sendSuccess(updatedCourse);
        } catch (error) {
            return VentureResponse.sendFailure(`Failed to update course: ${error.message}`);
        }
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.PROFESSOR)
    async deleteCourse(
        @Req() req: RequestWithUser,
        @Param('id') id: string
    ): Promise<VentureResponse<any>> {
        try {
            const course = await this.courseService.findById(id);
            if (!course) {
                return VentureResponse.sendFailure('Course not found');
            }
            
            const professorId = req.user.id || req.user._id;
            if (course.professorId !== professorId) {
                return VentureResponse.sendFailure('You do not have permission to delete this course');
            }
            
            const deleted = await this.courseService.delete(id);
            
            if (!deleted) {
                return VentureResponse.sendFailure('Failed to delete course');
            }
            
            return VentureResponse.sendSuccess({ deleted: true });
        } catch (error) {
            return VentureResponse.sendFailure(`Failed to delete course: ${error.message}`);
        }
    }

    @Get(':id/related')
    async getRelatedCourses(
        @Param('id') id: string,
        @Query('limit') limit: number = 3
    ): Promise<VentureResponse<any>> {
        try {
            const relatedCourses = await this.courseService.findRelatedCourses(id, limit);
            return VentureResponse.sendSuccess(relatedCourses);
        } catch (error) {
            return VentureResponse.sendFailure(`Failed to get related courses: ${error.message}`);
        }
    }

    @Get('professor/dashboard')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.PROFESSOR)
    async getProfessorCourses(
        @Req() req: RequestWithUser,
        @Query('page') page: number = 1,
        @Query('limit') limit: number = 10
    ): Promise<VentureResponse<any>> {
        try {
            const professorId = req.user.id || req.user._id;
            const courses = await this.courseService.findByProfessorId(professorId, page, limit);
            
            return VentureResponse.sendSuccess(courses);
        } catch (error) {
            return VentureResponse.sendFailure(`Failed to get professor courses: ${error.message}`);
        }
    }
} 
