import { Injectable } from '@nestjs/common';
import { CourseRepository } from '../repositories/course.repository';
import { Course } from '../schemas/course.schema';
import { CreateCourseDto, UpdateCourseDto, CourseResponseDto, CourseListResponseDto, CourseFilterDto } from '../dto/course.dto';

@Injectable()
export class CourseService {
    constructor(private readonly courseRepository: CourseRepository) {}

    async findAll(filters: any = {}): Promise<CourseListResponseDto> {
        const courses = await this.courseRepository.findAll(filters);
        const total = await this.courseRepository.count(filters);

        return {
            courses: courses.map(course => this.mapToResponseDto(course)),
            total,
            totalPages: 1,
            currentPage: 1,
            limit: courses.length
        };
    }

    async findFiltered(filterDto: CourseFilterDto): Promise<CourseListResponseDto> {
        const { page = 1, limit = 10 } = filterDto;
        const { courses, total } = await this.courseRepository.findFiltered(filterDto);
        const totalPages = Math.ceil(total / limit);

        return {
            courses: courses.map(course => this.mapToResponseDto(course)),
            total,
            totalPages,
            currentPage: page,
            limit
        };
    }

    async findById(id: string): Promise<CourseResponseDto | null> {
        const course = await this.courseRepository.findById(id);
        if (!course) {
            return null;
        }

        return this.mapToResponseDto(course);
    }

    async findByProfessorId(professorId: string, page = 1, limit = 10): Promise<CourseListResponseDto> {
        const { courses, total } = await this.courseRepository.findByProfessorId(professorId, page, limit);
        const totalPages = Math.ceil(total / limit);

        return {
            courses: courses.map(course => this.mapToResponseDto(course)),
            total,
            totalPages,
            currentPage: page,
            limit
        };
    }

    async create(professorId: string, createCourseDto: CreateCourseDto): Promise<CourseResponseDto> {
        const course = await this.courseRepository.create(professorId, createCourseDto);
        return this.mapToResponseDto(course);
    }

    async update(id: string, updateCourseDto: UpdateCourseDto): Promise<CourseResponseDto | null> {
        const updatedCourse = await this.courseRepository.update(id, updateCourseDto);
        if (!updatedCourse) {
            return null;
        }

        return this.mapToResponseDto(updatedCourse);
    }

    async delete(id: string): Promise<boolean> {
        return this.courseRepository.delete(id);
    }

    async findRelatedCourses(courseId: string, limit = 3): Promise<CourseResponseDto[]> {
        const currentCourse = await this.courseRepository.findById(courseId);
        if (!currentCourse) {
            return [];
        }

        const relatedCourses = await this.courseRepository.findRelatedCourses(
            courseId, 
            currentCourse.domain, 
            currentCourse.language, 
            limit
        );

        return relatedCourses.map(course => this.mapToResponseDto(course));
    }

    async addEnrolledStudent(courseId: string, studentId: string): Promise<CourseResponseDto | null> {
        const updatedCourse = await this.courseRepository.addEnrolledStudent(courseId, studentId);
        return updatedCourse ? this.mapToResponseDto(updatedCourse) : null;
    }

    async removeEnrolledStudent(courseId: string, studentId: string): Promise<CourseResponseDto | null> {
        const updatedCourse = await this.courseRepository.removeEnrolledStudent(courseId, studentId);
        return updatedCourse ? this.mapToResponseDto(updatedCourse) : null;
    }

    private mapToResponseDto(course: Course): CourseResponseDto {
        const courseObj = course.toObject ? course.toObject() : course;
        
        return {
            _id: courseObj._id.toString(),
            title: courseObj.title,
            description: courseObj.description,
            domain: courseObj.domain,
            startDate: courseObj.startDate,
            endDate: courseObj.endDate,
            sessions: courseObj.sessions,
            cost: courseObj.cost,
            priceUnit: courseObj.priceUnit,
            image: courseObj.image,
            availableSlots: courseObj.availableSlots,
            language: courseObj.language,
            professorId: courseObj.professorId.toString(),
            studentsEnrolled: courseObj.studentsEnrolled?.map(id => id.toString()) || [],
            modules: courseObj.modules || [],
            isActive: courseObj.isActive,
            createdAt: courseObj.createdAt,
            updatedAt: courseObj.updatedAt,
        };
    }
} 
