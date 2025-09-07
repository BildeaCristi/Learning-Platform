import {Injectable} from '@nestjs/common';
import {UserRepository} from '../repositories/user.repository';
import {User} from '../schemas/user.schema';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UserService {
    constructor(private readonly userRepository: UserRepository) {
    }

    async findAll(): Promise<User[]> {
        return this.userRepository.findAll();
    }

    async findByEmail(email: string): Promise<User | null> {
        return this.userRepository.findByEmail(email);
    }

    async findById(id: string): Promise<User | null> {
        return this.userRepository.findById(id);
    }

    async findByRole(role: string): Promise<User[]> {
        return this.userRepository.findByRole(role);
    }

    async create(userData: Partial<User>): Promise<User> {
        if (userData.password) {
            userData.password = await this.hashPassword(userData.password);
        }
        return this.userRepository.create(userData);
    }

    async update(id: string, userData: Partial<User>): Promise<User | null> {
        if (userData.password) {
            userData.password = await this.hashPassword(userData.password);
        }
        return this.userRepository.update(id, userData);
    }

    async addEnrolledCourse(userId: string, courseId: string): Promise<User | null> {
        return this.userRepository.addEnrolledCourse(userId, courseId);
    }

    async removeEnrolledCourse(userId: string, courseId: string): Promise<User | null> {
        return this.userRepository.removeEnrolledCourse(userId, courseId);
    }

    private async hashPassword(password: string): Promise<string> {
        const salt = await bcrypt.genSalt(10);
        return bcrypt.hash(password, salt);
    }
} 
