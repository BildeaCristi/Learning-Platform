import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Course } from '../schemas/course.schema';
import { CreateCourseDto, UpdateCourseDto, CourseFilterDto } from '../dto/course.dto';

@Injectable()
export class CourseRepository {
    constructor(
        @InjectModel(Course.name) private courseModel: Model<Course>,
    ) {}

    async findAll(filters: any = {}): Promise<Course[]> {
        return this.courseModel.find(filters)
            .sort({ createdAt: -1 }) // newest first
            .exec();
    }

    async findFiltered(filterDto: CourseFilterDto): Promise<{ courses: Course[], total: number }> {
        const { 
            search, 
            domain, 
            domains,
            language, 
            languages,
            startDate, 
            endDate, 
            status,
            sessions, 
            availability,
            minPrice,
            maxPrice,
            sortBy = 'newest',
            sortOrder = 'desc',
            page = 1, 
            limit = 10,
            preferredLanguage,
            isActive = true
        } = filterDto;

        const filter: any = { isActive };
        const andConditions: any[] = [];
        
        if (search) {
            andConditions.push({
                $or: [
                    { title: { $regex: search, $options: 'i' } },
                    { description: { $regex: search, $options: 'i' } },
                    { domain: { $regex: search, $options: 'i' } }
                ]
            });
        }

        if (domain) {
            andConditions.push({ domain: domain });
        } else if (domains && domains.length > 0) {
            andConditions.push({ domain: { $in: domains } });
        }

        if (language) {
            andConditions.push({ language: language });
        } else if (languages && languages.length > 0) {
            andConditions.push({ language: { $in: languages } });
        }

        if (startDate && endDate) {
            const start = new Date(startDate);
            const end = new Date(endDate);
            
            andConditions.push({
                $or: [
                    { startDate: { $gte: start, $lte: end } },
                    { endDate: { $gte: start, $lte: end } },
                    { $and: [{ startDate: { $lte: start } }, { endDate: { $gte: end } }] }
                ]
            });
        }

        if (status) {
            const today = new Date();
            
            if (status === 'available') {
                andConditions.push({
                    $and: [
                        { isActive: true },
                        { availableSlots: { $gt: 0 } },
                        { startDate: { $gt: today } }
                    ]
                });
            } else if (status === 'full') {
                andConditions.push({ availableSlots: { $lte: 0 } });
            } else if (status === 'started') {
                andConditions.push({ startDate: { $lte: today } });
            } else if (status === 'inactive') {
                filter.isActive = false;
            } else if (status === 'few-spots') {
                andConditions.push({
                    $and: [
                        { availableSlots: { $gte: 1, $lte: 5 } },
                        { isActive: true },
                        { startDate: { $gt: today } }
                    ]
                });
            }
        }

        if (sessions) {
            if (sessions === 'short') {
                andConditions.push({ sessions: { $lt: 10 } });
            } else if (sessions === 'medium') {
                andConditions.push({ sessions: { $gte: 10, $lte: 15 } });
            } else if (sessions === 'extended') {
                andConditions.push({ sessions: { $gt: 15 } });
            }
        }

        if (availability) {
            if (availability === 'limited') {
                andConditions.push({ availableSlots: { $lt: 10 } });
            } else if (availability === 'good') {
                andConditions.push({ availableSlots: { $gte: 10, $lte: 15 } });
            } else if (availability === 'high') {
                andConditions.push({ availableSlots: { $gt: 15 } });
            }
        }

        if (minPrice !== undefined || maxPrice !== undefined) {
            const priceFilter: any = {};
            if (minPrice !== undefined) {
                priceFilter.$gte = minPrice;
            }
            if (maxPrice !== undefined) {
                priceFilter.$lte = maxPrice;
            }
            andConditions.push({ cost: priceFilter });
        }

        if (andConditions.length > 0) {
            filter.$and = andConditions;
        }

        const total = await this.courseModel.countDocuments(filter).exec();

        const skip = (page - 1) * limit;

        let sortCriteria: any = {};
        
        switch (sortBy) {
            case 'newest':
                sortCriteria = { createdAt: sortOrder === 'asc' ? 1 : -1 };
                break;
            case 'oldest':
                sortCriteria = { createdAt: sortOrder === 'desc' ? -1 : 1 };
                break;
            case 'price-low':
                sortCriteria = { cost: 1, createdAt: -1 };
                break;
            case 'price-high':
                sortCriteria = { cost: -1, createdAt: -1 };
                break;
            case 'title':
                sortCriteria = { title: sortOrder === 'asc' ? 1 : -1, createdAt: -1 };
                break;
            case 'sessions':
                sortCriteria = { sessions: sortOrder === 'asc' ? 1 : -1, createdAt: -1 };
                break;
            case 'availability':
                sortCriteria = { availableSlots: sortOrder === 'asc' ? 1 : -1, createdAt: -1 };
                break;
            default:
                sortCriteria = { createdAt: -1 };
        }
        
        const courses = await this.courseModel.find(filter)
            .sort(sortCriteria)
            .skip(skip)
            .limit(limit)
            .exec();

        if (preferredLanguage && courses.length > 0) {
            courses.sort((a, b) => {
                if (a.language === preferredLanguage && b.language !== preferredLanguage) return -1;
                if (b.language === preferredLanguage && a.language !== preferredLanguage) return 1;
                
                return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
            });
        }

        return { courses, total };
    }

    async findById(id: string): Promise<Course | null> {
        if (!Types.ObjectId.isValid(id)) {
            return null;
        }
        return this.courseModel.findById(id).exec();
    }

    async findByProfessorId(professorId: string, page = 1, limit = 10): Promise<{ courses: Course[], total: number }> {
        if (!Types.ObjectId.isValid(professorId)) {
            return { courses: [], total: 0 };
        }

        const filter = { professorId: new Types.ObjectId(professorId) };
        const total = await this.courseModel.countDocuments(filter).exec();
        
        const skip = (page - 1) * limit;
        
        const courses = await this.courseModel.find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .exec();

        return { courses, total };
    }

    async create(professorId: string, createCourseDto: CreateCourseDto): Promise<Course> {
        const newCourse = new this.courseModel({
            ...createCourseDto,
            professorId: new Types.ObjectId(professorId),
            studentsEnrolled: [],
            isActive: true,
        });

        return newCourse.save();
    }

    async update(id: string, updateCourseDto: UpdateCourseDto): Promise<Course | null> {
        if (!Types.ObjectId.isValid(id)) {
            return null;
        }

        return this.courseModel.findByIdAndUpdate(
            id,
            { $set: updateCourseDto },
            { new: true }, // return the updated document
        ).exec();
    }

    async delete(id: string): Promise<boolean> {
        if (!Types.ObjectId.isValid(id)) {
            return false;
        }

        const result = await this.courseModel.deleteOne({ _id: id }).exec();
        return result.deletedCount > 0;
    }

    async count(filters: any = {}): Promise<number> {
        return this.courseModel.countDocuments(filters).exec();
    }

    async findRelatedCourses(courseId: string, domain: string, language: string, limit = 3): Promise<Course[]> {
        if (!Types.ObjectId.isValid(courseId)) {
            return [];
        }

        const sameDomainCourses = await this.courseModel.find({
            _id: { $ne: new Types.ObjectId(courseId) },
            isActive: true,
            domain: domain
        })
        .sort({ createdAt: -1 })
        .limit(limit)
        .exec();

        let relatedCourses = [...sameDomainCourses];
        if (relatedCourses.length < limit) {
            const sameLanguageCourses = await this.courseModel.find({
                _id: { 
                    $ne: new Types.ObjectId(courseId),
                    $nin: relatedCourses.map(c => c._id)
                },
                isActive: true,
                language: language
            })
            .sort({ createdAt: -1 })
            .limit(limit - relatedCourses.length)
            .exec();

            relatedCourses = [...relatedCourses, ...sameLanguageCourses];
        }

        return relatedCourses;
    }

    async addEnrolledStudent(courseId: string, studentId: string): Promise<Course | null> {
        if (!Types.ObjectId.isValid(courseId) || !Types.ObjectId.isValid(studentId)) {
            return null;
        }

        const course = await this.courseModel.findById(courseId).exec();
        if (!course) {
            return null;
        }

        const studentObjectId = new Types.ObjectId(studentId);
        const isAlreadyEnrolled = course.studentsEnrolled.some(id => id.equals(studentObjectId));

        if (isAlreadyEnrolled) {
            return course; // Student already enrolled, return current course
        }

        return this.courseModel
            .findByIdAndUpdate(
                courseId,
                { 
                    $push: { studentsEnrolled: studentObjectId },
                    $inc: { availableSlots: -1 }
                },
                { new: true }
            )
            .exec();
    }

    async removeEnrolledStudent(courseId: string, studentId: string): Promise<Course | null> {
        if (!Types.ObjectId.isValid(courseId) || !Types.ObjectId.isValid(studentId)) {
            return null;
        }

        const course = await this.courseModel.findById(courseId).exec();
        if (!course) {
            return null;
        }

        const studentObjectId = new Types.ObjectId(studentId);
        const isEnrolled = course.studentsEnrolled.some(id => id.equals(studentObjectId));

        if (!isEnrolled) {
            return course; // Student not enrolled, return current course
        }

        return this.courseModel
            .findByIdAndUpdate(
                courseId,
                { 
                    $pull: { studentsEnrolled: studentObjectId },
                    $inc: { availableSlots: 1 }
                },
                { new: true }
            )
            .exec();
    }
} 
