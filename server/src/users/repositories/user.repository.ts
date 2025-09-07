import {Injectable} from '@nestjs/common';
import {InjectModel} from '@nestjs/mongoose';
import {Model, Types} from 'mongoose';
import {User} from '../schemas/user.schema';

@Injectable()
export class UserRepository {
    constructor(@InjectModel(User.name) private userModel: Model<User>) {
    }

    async create(user: Partial<User>): Promise<User> {
        const newUser = new this.userModel(user);
        return newUser.save();
    }

    async findAll(): Promise<User[]> {
        return this.userModel.find().exec();
    }

    async findByEmail(email: string): Promise<User | null> {
        return this.userModel.findOne({email}).exec();
    }

    async findById(id: string): Promise<User | null> {
        return this.userModel.findById(id).exec();
    }

    async findByRole(role: string): Promise<User[]> {
        return this.userModel.find({ role }).exec();
    }

    async update(id: string, userData: Partial<User>): Promise<User | null> {
        return this.userModel
            .findByIdAndUpdate(id, userData, {new: true})
            .exec();
    }

    async addEnrolledCourse(userId: string, courseId: string): Promise<User | null> {
        if (!Types.ObjectId.isValid(userId) || !Types.ObjectId.isValid(courseId)) {
            return null;
        }

        return this.userModel
            .findByIdAndUpdate(
                userId,
                { $addToSet: { enrolledCourses: new Types.ObjectId(courseId) } },
                { new: true }
            )
            .exec();
    }

    async removeEnrolledCourse(userId: string, courseId: string): Promise<User | null> {
        if (!Types.ObjectId.isValid(userId) || !Types.ObjectId.isValid(courseId)) {
            return null;
        }

        return this.userModel
            .findByIdAndUpdate(
                userId,
                { $pull: { enrolledCourses: new Types.ObjectId(courseId) } },
                { new: true }
            )
            .exec();
    }
} 
