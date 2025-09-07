import {Body, Controller, Post, UseGuards, Req, Get} from '@nestjs/common';
import {AuthService} from '../services/auth.service';
import {AuthGuard} from '@nestjs/passport';
import {
    LoginDto,
    LoginResponse,
    ProfileResponse,
    RegisterDto,
    RegisterResponse,
    UserResponse,
    ChangePasswordDto
} from '../dto/auth.dto';
import {VentureResponse} from '../../common/response/response';
import {RequestWithUser} from '../../common/interfaces/request.interface';
import {User} from '../../users/schemas/user.schema';
import {JwtAuthGuard} from '../guards/jwt-auth.guard';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {
    }

    @Post('register')
    async register(@Body() registerDto: RegisterDto): Promise<VentureResponse<RegisterResponse | null>> {
        try {
            const response: RegisterResponse | null = await this.authService.register(registerDto);

            if (!response) {
                return VentureResponse.sendFailure('User with this email already exists');
            }

            return VentureResponse.sendSuccess(response);
        } catch (error) {
            return VentureResponse.sendFailure(`Registration failed: ${error.message}`);
        }
    }

    @Post('login')
    async login(@Body() loginDto: LoginDto): Promise<VentureResponse<LoginResponse | null>> {
        try {
            const user: User | null = await this.authService.validateCredentials(loginDto.email, loginDto.password);

            if (!user) {
                return VentureResponse.sendFailure('Invalid credentials');
            }

            const loginResponse = await this.authService.login(user);

            return VentureResponse.sendSuccess(loginResponse);
        } catch (error) {
            return VentureResponse.sendFailure(`Login failed: ${error.message}`);
        }
    }

    @Post('change-password')
    @UseGuards(JwtAuthGuard)
    async changePassword(
        @Req() req: RequestWithUser,
        @Body() changePasswordDto: ChangePasswordDto
    ): Promise<VentureResponse<boolean | null>> {
        try {
            if (!req.user) {
                return VentureResponse.sendFailure('User not authenticated');
            }

            const userId = req.user.id || req.user._id;
            if (!userId) {
                return VentureResponse.sendFailure('Invalid user ID');
            }

            const isSuccess = await this.authService.changePassword(
                userId,
                changePasswordDto.currentPassword,
                changePasswordDto.newPassword
            );

            if (!isSuccess) {
                return VentureResponse.sendFailure('Current password is incorrect');
            }

            return VentureResponse.sendSuccess(true);
        } catch (error) {
            return VentureResponse.sendFailure(`Password change failed: ${error.message}`);
        }
    }
} 
