import {Injectable} from '@nestjs/common';
import {JwtService} from '@nestjs/jwt';
import {ConfigService} from '@nestjs/config';
import {UserService} from '../../users/services/user.service';
import {User} from '../../users/schemas/user.schema';
import {LoginResponse, RegisterDto, RegisterResponse, UserResponse} from '../dto/auth.dto';
import {Types} from 'mongoose';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
    constructor(
        private readonly userService: UserService,
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService,
    ) {
    }

    async register(registerDto: RegisterDto): Promise<RegisterResponse | null> {
        const existingUser = await this.userService.findByEmail(registerDto.email);
        if (existingUser) {
            return null;
        }

        const user = await this.userService.create(registerDto);
        const {password, ...userResponse} = user.toObject() as User & { password: string };

        return { user: userResponse as UserResponse };
    }

    async validateCredentials(email: string, password: string): Promise<User | null> {
        const user = await this.userService.findByEmail(email);
        if (!user) return null;

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) return null;

        return user;
    }

    async login(user: User): Promise<LoginResponse> {
        const payload = { email: user.email, sub: user._id };
        const accessToken = this.jwtService.sign(payload);

        const {password, ...userInfo} = user.toObject() as User & { password: string };

        return {
            accessToken,
            user: userInfo as UserResponse,
        };
    }

    async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<boolean> {
        const user = await this.userService.findById(userId);
        if (!user) {
            return false;
        }

        const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
        if (!isPasswordValid) {
            return false;
        }

        await this.userService.update(userId, { password: newPassword });
        return true;
    }
} 
