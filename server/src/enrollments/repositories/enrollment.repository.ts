import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Enrollment } from '../schemas/enrollment.schema';
import { CreateEnrollmentDto, UpdateEnrollmentDto } from '../dto/enrollment.dto';

@Injectable()
export class EnrollmentRepository {
    constructor(
        @InjectModel(Enrollment.name) private enrollmentModel: Model<Enrollment>,
    ) {}

    async create(studentId: string, courseId: string, totalCost: number, priceUnit: string): Promise<Enrollment> {
        const enrollment = new this.enrollmentModel({
            studentId: new Types.ObjectId(studentId),
            courseId: new Types.ObjectId(courseId),
            totalCost,
            priceUnit,
            enrollmentDate: new Date(),
            status: 'active',
            progress: 0
        });

        return enrollment.save();
    }

    async findByStudentId(studentId: string): Promise<Enrollment[]> {
        if (!Types.ObjectId.isValid(studentId)) {
            return [];
        }

        return this.enrollmentModel
            .find({ studentId: new Types.ObjectId(studentId) })
            .populate({
                path: 'courseId',
                select: '_id title description domain startDate endDate sessions cost priceUnit image availableSlots language professorId modules isActive'
            })
            .sort({ enrollmentDate: -1 })
            .exec();
    }

    async findByCourseId(courseId: string): Promise<Enrollment[]> {
        if (!Types.ObjectId.isValid(courseId)) {
            return [];
        }

        return this.enrollmentModel
            .find({ courseId: new Types.ObjectId(courseId) })
            .populate({
                path: 'studentId',
                select: '_id name email preferredLanguage'
            })
            .populate({
                path: 'courseId',
                select: '_id title description domain startDate endDate sessions cost priceUnit image availableSlots language professorId modules isActive'
            })
            .sort({ enrollmentDate: -1 })
            .exec();
    }

    async findByStudentAndCourse(studentId: string, courseId: string): Promise<Enrollment | null> {
        if (!Types.ObjectId.isValid(studentId) || !Types.ObjectId.isValid(courseId)) {
            return null;
        }

        return this.enrollmentModel
            .findOne({
                studentId: new Types.ObjectId(studentId),
                courseId: new Types.ObjectId(courseId)
            })
            .exec();
    }

    async updateProgress(enrollmentId: string, progress: number): Promise<Enrollment | null> {
        if (!Types.ObjectId.isValid(enrollmentId)) {
            return null;
        }

        return this.enrollmentModel
            .findByIdAndUpdate(
                enrollmentId,
                { progress, updatedAt: new Date() },
                { new: true }
            )
            .exec();
    }

    async updateStatus(enrollmentId: string, status: string): Promise<Enrollment | null> {
        if (!Types.ObjectId.isValid(enrollmentId)) {
            return null;
        }

        return this.enrollmentModel
            .findByIdAndUpdate(
                enrollmentId,
                { status, updatedAt: new Date() },
                { new: true }
            )
            .exec();
    }

    async delete(enrollmentId: string): Promise<boolean> {
        if (!Types.ObjectId.isValid(enrollmentId)) {
            return false;
        }

        const result = await this.enrollmentModel.deleteOne({ _id: enrollmentId }).exec();
        return result.deletedCount > 0;
    }

    async deleteByStudentAndCourse(studentId: string, courseId: string): Promise<boolean> {
        if (!Types.ObjectId.isValid(studentId) || !Types.ObjectId.isValid(courseId)) {
            return false;
        }

        const result = await this.enrollmentModel.deleteOne({
            studentId: new Types.ObjectId(studentId),
            courseId: new Types.ObjectId(courseId)
        }).exec();
        
        return result.deletedCount > 0;
    }

    async countByCourseId(courseId: string): Promise<number> {
        if (!Types.ObjectId.isValid(courseId)) {
            return 0;
        }

        return this.enrollmentModel.countDocuments({
            courseId: new Types.ObjectId(courseId),
            status: 'active'
        }).exec();
    }

    async getTotalCostByStudent(studentId: string): Promise<number> {
        if (!Types.ObjectId.isValid(studentId)) {
            return 0;
        }

        const result = await this.enrollmentModel.aggregate([
            { $match: { studentId: new Types.ObjectId(studentId), status: 'active' } },
            { $group: { _id: null, totalCost: { $sum: '$totalCost' } } }
        ]).exec();

        return result.length > 0 ? result[0].totalCost : 0;
    }

    async findByCourseIds(courseIds: string[]): Promise<Enrollment[]> {
        const validCourseIds = courseIds.filter(id => Types.ObjectId.isValid(id));
        
        if (validCourseIds.length === 0) {
            return [];
        }

        return this.enrollmentModel
            .find({ courseId: { $in: validCourseIds.map(id => new Types.ObjectId(id)) } })
            .populate({
                path: 'studentId',
                select: '_id name email preferredLanguage'
            })
            .populate({
                path: 'courseId',
                select: '_id title description domain startDate endDate sessions cost priceUnit image availableSlots language professorId modules isActive'
            })
            .sort({ enrollmentDate: -1 })
            .exec();
    }

    async updateEnrollmentDate(enrollmentId: string, newDate: Date): Promise<Enrollment | null> {
        if (!Types.ObjectId.isValid(enrollmentId)) {
            return null;
        }

        return this.enrollmentModel
            .findByIdAndUpdate(
                enrollmentId,
                { enrollmentDate: newDate, updatedAt: new Date() },
                { new: true }
            )
            .exec();
    }
} 
