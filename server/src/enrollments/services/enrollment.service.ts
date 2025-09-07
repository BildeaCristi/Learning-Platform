import { Injectable, BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { EnrollmentRepository } from '../repositories/enrollment.repository';
import { CourseService } from '../../courses/services/course.service';
import { UserService } from '../../users/services/user.service';
import { EnrollmentResponseDto, StudentEnrollmentsResponseDto } from '../dto/enrollment.dto';
import { Types } from 'mongoose';

@Injectable()
export class EnrollmentService {
    constructor(
        private readonly enrollmentRepository: EnrollmentRepository,
        private readonly courseService: CourseService,
        private readonly userService: UserService,
    ) {}

    async enrollStudent(studentId: string, courseId: string): Promise<EnrollmentResponseDto> {
        const student = await this.userService.findById(studentId);
        if (!student) {
            throw new NotFoundException('Student not found');
        }

        const course = await this.courseService.findById(courseId);
        if (!course) {
            throw new NotFoundException('Course not found');
        }

        if (!course.isActive) {
            throw new BadRequestException('Course is not active');
        }

        const existingEnrollment = await this.enrollmentRepository.findByStudentAndCourse(studentId, courseId);
        if (existingEnrollment) {
            throw new ConflictException('Student is already enrolled in this course');
        }

        if (course.availableSlots <= 0) {
            throw new BadRequestException('Course is full - no available slots');
        }

        const courseStartDate = new Date(course.startDate);
        const today = new Date();
        if (courseStartDate < today) {
            throw new BadRequestException('Cannot enroll in a course that has already started');
        }

        const totalCost = course.cost;
        const priceUnit = course.priceUnit || 'RON';

        const enrollment = await this.enrollmentRepository.create(studentId, courseId, totalCost, priceUnit);

        await this.userService.addEnrolledCourse(studentId, courseId);

        await this.courseService.addEnrolledStudent(courseId, studentId);

        const enrollmentObj = enrollment.toObject ? enrollment.toObject() : enrollment;
        return {
            _id: enrollmentObj._id.toString(),
            studentId: enrollmentObj.studentId.toString(),
            courseId: courseId,
            enrollmentDate: enrollmentObj.enrollmentDate,
            totalCost: enrollmentObj.totalCost,
            priceUnit: enrollmentObj.priceUnit,
            status: enrollmentObj.status,
            progress: enrollmentObj.progress,
            createdAt: enrollmentObj.createdAt,
            updatedAt: enrollmentObj.updatedAt,
            course: {
                _id: course._id,
                title: course.title,
                description: course.description,
                domain: course.domain,
                startDate: course.startDate,
                endDate: course.endDate,
                sessions: course.sessions,
                cost: course.cost,
                priceUnit: course.priceUnit,
                image: course.image,
                availableSlots: course.availableSlots,
                language: course.language,
                professorId: course.professorId,
                modules: course.modules,
                isActive: course.isActive,
            },
            student: {
                _id: (student as any)._id.toString(),
                name: student.name,
                email: student.email,
                preferredLanguage: student.preferredLanguage,
            },
        };
    }

    async getStudentEnrollments(studentId: string): Promise<StudentEnrollmentsResponseDto> {
        const enrollments = await this.enrollmentRepository.findByStudentId(studentId);
        
        const enrolledCourses = enrollments
            .filter(enrollment => enrollment.courseId && enrollment.status === 'active')
            .map(enrollment => enrollment.courseId);

        const progress: Record<string, number> = {};
        enrollments.forEach(enrollment => {
            if (enrollment.courseId && typeof enrollment.courseId === 'object' && '_id' in enrollment.courseId) {
                progress[enrollment.courseId._id.toString()] = enrollment.progress;
            }
        });

        const totalCost = await this.enrollmentRepository.getTotalCostByStudent(studentId);

        return {
            enrollments: enrollments.map(enrollment => this.mapToResponseDto(enrollment)),
            enrolledCourses,
            progress,
            totalCost,
            totalEnrollments: enrollments.length
        };
    }

    async getUpcomingSessions(studentId: string, days: number = 7): Promise<any[]> {
        const enrollments = await this.enrollmentRepository.findByStudentId(studentId);
        const today = new Date();
        const futureDate = new Date();
        futureDate.setDate(today.getDate() + days);

        const upcomingSessions: any[] = [];

        enrollments.forEach(enrollment => {
            if (enrollment.courseId && typeof enrollment.courseId === 'object' && '_id' in enrollment.courseId) {
                const course = enrollment.courseId as any;
                const courseStartDate = new Date(course.startDate);
                
                if (courseStartDate >= today && courseStartDate <= futureDate) {
                    upcomingSessions.push({
                        course: {
                            _id: course._id.toString(),
                            title: course.title,
                            domain: course.domain,
                            language: course.language,
                            startDate: course.startDate,
                            endDate: course.endDate,
                            sessions: course.sessions
                        },
                        date: courseStartDate,
                        type: 'course_start'
                    });
                }

                if (courseStartDate <= futureDate && new Date(course.endDate) >= today) {
                    const sessionDuration = Math.floor((new Date(course.endDate).getTime() - courseStartDate.getTime()) / (1000 * 60 * 60 * 24 * 7)); // weeks
                    const sessionsPerWeek = Math.ceil(course.sessions / Math.max(1, sessionDuration));
                    
                    for (let week = 0; week < Math.ceil(days / 7); week++) {
                        for (let session = 0; session < sessionsPerWeek; session++) {
                            const sessionDate = new Date(courseStartDate);
                            sessionDate.setDate(sessionDate.getDate() + (week * 7) + (session * Math.floor(7 / sessionsPerWeek)));
                            
                            if (sessionDate >= today && sessionDate <= futureDate) {
                                upcomingSessions.push({
                                    course: {
                                        _id: course._id.toString(),
                                        title: course.title,
                                        domain: course.domain,
                                        language: course.language,
                                        startDate: course.startDate,
                                        endDate: course.endDate,
                                        sessions: course.sessions
                                    },
                                    date: sessionDate,
                                    type: 'session',
                                    sessionNumber: (week * sessionsPerWeek) + session + 1
                                });
                            }
                        }
                    }
                }
            }
        });

        return upcomingSessions.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    }

    async getCourseEnrollments(courseId: string): Promise<EnrollmentResponseDto[]> {
        const enrollments = await this.enrollmentRepository.findByCourseId(courseId);
        return enrollments.map(enrollment => this.mapToResponseDto(enrollment));
    }

    async unenrollStudent(studentId: string, courseId: string): Promise<boolean> {
        const enrollment = await this.enrollmentRepository.findByStudentAndCourse(studentId, courseId);
        if (!enrollment) {
            throw new NotFoundException('Enrollment not found');
        }

        const course = await this.courseService.findById(courseId);
        if (course) {
            const courseStartDate = new Date(course.startDate);
            const today = new Date();
            if (courseStartDate < today) {
                throw new BadRequestException('Cannot unenroll from a course that has already started');
            }
        }

        const deleted = await this.enrollmentRepository.deleteByStudentAndCourse(studentId, courseId);
        
        if (deleted) {
            await this.userService.removeEnrolledCourse(studentId, courseId);
            
            await this.courseService.removeEnrolledStudent(courseId, studentId);
        }

        return deleted;
    }

    async updateProgress(studentId: string, courseId: string, progress: number): Promise<EnrollmentResponseDto | null> {
        const enrollment = await this.enrollmentRepository.findByStudentAndCourse(studentId, courseId);
        if (!enrollment) {
            throw new NotFoundException('Enrollment not found');
        }

        const updatedEnrollment = await this.enrollmentRepository.updateProgress((enrollment._id as any).toString(), progress);
        return updatedEnrollment ? this.mapToResponseDto(updatedEnrollment) : null;
    }

    async checkCourseAvailability(courseId: string, studentId?: string): Promise<{
        isAvailable: boolean;
        availableSlots: number;
        currentEnrollments: number;
        isAlreadyEnrolled: boolean;
        hasStarted: boolean;
        reason?: string;
    }> {
        const course = await this.courseService.findById(courseId);
        if (!course) {
            return {
                isAvailable: false,
                availableSlots: 0,
                currentEnrollments: 0,
                isAlreadyEnrolled: false,
                hasStarted: false,
                reason: 'Course not found'
            };
        }

        const currentEnrollments = await this.enrollmentRepository.countByCourseId(courseId);
        const availableSlots = course.availableSlots; // Use the updated availableSlots from the course
        
        const courseStartDate = new Date(course.startDate);
        const today = new Date();
        const hasStarted = courseStartDate < today;

        let isAlreadyEnrolled = false;
        if (studentId) {
            const existingEnrollment = await this.enrollmentRepository.findByStudentAndCourse(studentId, courseId);
            isAlreadyEnrolled = !!existingEnrollment;
        }

        let isAvailable = course.isActive && availableSlots > 0 && !hasStarted && !isAlreadyEnrolled;
        let reason: string | undefined;

        if (!course.isActive) {
            reason = 'Course is not active';
        } else if (availableSlots <= 0) {
            reason = 'Course is full';
        } else if (hasStarted) {
            reason = 'Course has already started';
        } else if (isAlreadyEnrolled) {
            reason = 'Already enrolled in this course';
        }

        return {
            isAvailable,
            availableSlots: Math.max(0, availableSlots),
            currentEnrollments,
            isAlreadyEnrolled,
            hasStarted,
            reason
        };
    }

    async getCourseEnrollmentStatistics(courseId: string): Promise<{
        monthlyEnrollments: Array<{ month: string; count: number; revenue: number }>;
        totalEnrollments: number;
        totalRevenue: number;
        averageEnrollmentsPerMonth: number;
    }> {
        const enrollments = await this.enrollmentRepository.findByCourseId(courseId);
        
        const monthlyData = new Map<string, { count: number; revenue: number }>();
        let totalRevenue = 0;
        
        enrollments.forEach(enrollment => {
            const enrollmentDate = new Date(enrollment.enrollmentDate);
            const monthKey = `${enrollmentDate.getFullYear()}-${String(enrollmentDate.getMonth() + 1).padStart(2, '0')}`;
            
            if (!monthlyData.has(monthKey)) {
                monthlyData.set(monthKey, { count: 0, revenue: 0 });
            }
            
            const monthData = monthlyData.get(monthKey)!;
            monthData.count += 1;
            monthData.revenue += enrollment.totalCost;
            totalRevenue += enrollment.totalCost;
        });
        
        const monthlyEnrollments = Array.from(monthlyData.entries())
            .map(([month, data]) => ({
                month,
                count: data.count,
                revenue: data.revenue
            }))
            .sort((a, b) => a.month.localeCompare(b.month));
        
        return {
            monthlyEnrollments,
            totalEnrollments: enrollments.length,
            totalRevenue,
            averageEnrollmentsPerMonth: monthlyEnrollments.length > 0 
                ? enrollments.length / monthlyEnrollments.length 
                : 0
        };
    }

    async getCourseEnrollmentCalendar(courseId: string): Promise<{
        enrollmentDates: Array<{ date: string; count: number; students: Array<{ name: string; email: string }> }>;
        courseInfo: any;
    }> {
        const enrollments = await this.enrollmentRepository.findByCourseId(courseId);
        const course = await this.courseService.findById(courseId);
        
        const dateData = new Map<string, Array<{ name: string; email: string }>>();
        
        enrollments.forEach(enrollment => {
            if (enrollment.studentId && typeof enrollment.studentId === 'object' && 'name' in enrollment.studentId) {
                const enrollmentDate = new Date(enrollment.enrollmentDate);
                const dateKey = enrollmentDate.toISOString().split('T')[0]; // YYYY-MM-DD format
                
                if (!dateData.has(dateKey)) {
                    dateData.set(dateKey, []);
                }
                
                const student = enrollment.studentId as any;
                dateData.get(dateKey)!.push({
                    name: student.name,
                    email: student.email
                });
            }
        });
        
        const enrollmentDates = Array.from(dateData.entries())
            .map(([date, students]) => ({
                date,
                count: students.length,
                students
            }))
            .sort((a, b) => a.date.localeCompare(b.date));
        
        return {
            enrollmentDates,
            courseInfo: course
        };
    }

    async getProfessorEnrollmentOverview(professorId: string): Promise<{
        totalCourses: number;
        totalEnrollments: number;
        totalRevenue: number;
        recentEnrollments: Array<any>;
        topCourses: Array<{ courseId: string; title: string; enrollments: number; revenue: number }>;
        monthlyStatistics: Array<{ month: string; count: number; revenue: number }>;
    }> {
        const professorCourses = await this.courseService.findByProfessorId(professorId, 1, 1000);
        const courseIds = professorCourses.courses.map(course => course._id);
        
        const allEnrollments = await this.enrollmentRepository.findByCourseIds(courseIds);
        
        let totalRevenue = 0;
        const courseStats = new Map<string, { title: string; enrollments: number; revenue: number }>();
        
        professorCourses.courses.forEach(course => {
            courseStats.set(course._id, {
                title: course.title,
                enrollments: 0,
                revenue: 0
            });
        });
        
        const monthlyData = new Map<string, { count: number; revenue: number }>();
        
        allEnrollments.forEach(enrollment => {
            const courseId = enrollment.courseId?._id?.toString() || enrollment.courseId?.toString();
            if (courseId && courseStats.has(courseId)) {
                const stats = courseStats.get(courseId)!;
                stats.enrollments += 1;
                stats.revenue += enrollment.totalCost || 0;
                totalRevenue += enrollment.totalCost || 0;
            }
            
            const enrollmentDate = new Date(enrollment.enrollmentDate);
            const monthKey = `${enrollmentDate.getFullYear()}-${String(enrollmentDate.getMonth() + 1).padStart(2, '0')}`;
            
            if (!monthlyData.has(monthKey)) {
                monthlyData.set(monthKey, { count: 0, revenue: 0 });
            }
            
            const monthData = monthlyData.get(monthKey)!;
            monthData.count += 1;
            monthData.revenue += enrollment.totalCost || 0;
        });
        
        const monthlyStatistics = Array.from(monthlyData.entries())
            .map(([month, data]) => ({
                month,
                count: data.count,
                revenue: data.revenue
            }))
            .sort((a, b) => a.month.localeCompare(b.month));
        
        const recentEnrollments = allEnrollments
            .sort((a, b) => new Date(b.enrollmentDate).getTime() - new Date(a.enrollmentDate).getTime())
            .slice(0, 10)
            .map(enrollment => {
                try {
                    const studentName = (enrollment.studentId && typeof enrollment.studentId === 'object' && 'name' in enrollment.studentId) 
                        ? (enrollment.studentId as any).name 
                        : 'Unknown Student';
                    
                    const courseTitle = (enrollment.courseId && typeof enrollment.courseId === 'object' && 'title' in enrollment.courseId) 
                        ? (enrollment.courseId as any).title 
                        : 'Unknown Course';
                    
                    return {
                        id: enrollment._id?.toString() || enrollment.id?.toString(),
                        enrollmentDate: enrollment.enrollmentDate,
                        amount: enrollment.totalCost || 0,
                        studentName,
                        courseTitle
                    };
                } catch (error) {
                    console.error('Error mapping enrollment:', error);
                    return {
                        id: 'unknown',
                        enrollmentDate: new Date(),
                        amount: 0,
                        studentName: 'Unknown Student',
                        courseTitle: 'Unknown Course'
                    };
                }
            });
        
        const topCourses = Array.from(courseStats.entries())
            .map(([courseId, stats]) => ({
                courseId,
                title: stats.title,
                enrollments: stats.enrollments,
                revenue: stats.revenue
            }))
            .sort((a, b) => b.enrollments - a.enrollments)
            .slice(0, 5);
        
        return {
            totalCourses: professorCourses.courses.length,
            totalEnrollments: allEnrollments.length,
            totalRevenue,
            recentEnrollments,
            topCourses,
            monthlyStatistics
        };
    }

    async findByStudentAndCourse(studentId: string, courseId: string): Promise<any> {
        return await this.enrollmentRepository.findByStudentAndCourse(studentId, courseId);
    }

    async updateEnrollmentDate(enrollmentId: string, newDate: Date): Promise<any> {
        return await this.enrollmentRepository.updateEnrollmentDate(enrollmentId, newDate);
    }

    private mapToResponseDto(enrollment: any): EnrollmentResponseDto {
        const enrollmentObj = enrollment.toObject ? enrollment.toObject() : enrollment;
        
        return {
            _id: enrollmentObj._id?.toString() || '',
            studentId: enrollmentObj.studentId?._id?.toString() || enrollmentObj.studentId?.toString() || '',
            courseId: enrollmentObj.courseId?._id?.toString() || enrollmentObj.courseId?.toString() || '',
            enrollmentDate: enrollmentObj.enrollmentDate,
            totalCost: enrollmentObj.totalCost || 0,
            priceUnit: enrollmentObj.priceUnit || 'RON',
            status: enrollmentObj.status || 'active',
            progress: enrollmentObj.progress || 0,
            createdAt: enrollmentObj.createdAt,
            updatedAt: enrollmentObj.updatedAt,
            course: enrollmentObj.courseId && typeof enrollmentObj.courseId === 'object' && enrollmentObj.courseId._id ? {
                _id: enrollmentObj.courseId._id.toString(),
                title: enrollmentObj.courseId.title || '',
                description: enrollmentObj.courseId.description || '',
                domain: enrollmentObj.courseId.domain || '',
                startDate: enrollmentObj.courseId.startDate,
                endDate: enrollmentObj.courseId.endDate,
                sessions: enrollmentObj.courseId.sessions || 0,
                cost: enrollmentObj.courseId.cost || 0,
                priceUnit: enrollmentObj.courseId.priceUnit || 'RON',
                image: enrollmentObj.courseId.image,
                availableSlots: enrollmentObj.courseId.availableSlots || 0,
                language: enrollmentObj.courseId.language || 'en',
                professorId: enrollmentObj.courseId.professorId?.toString() || '',
                modules: enrollmentObj.courseId.modules || [],
                isActive: enrollmentObj.courseId.isActive !== undefined ? enrollmentObj.courseId.isActive : true,
            } : undefined,
            student: enrollmentObj.studentId && typeof enrollmentObj.studentId === 'object' && enrollmentObj.studentId._id ? {
                _id: enrollmentObj.studentId._id.toString(),
                name: enrollmentObj.studentId.name || '',
                email: enrollmentObj.studentId.email || '',
                preferredLanguage: enrollmentObj.studentId.preferredLanguage || 'en',
            } : undefined,
        };
    }
} 
