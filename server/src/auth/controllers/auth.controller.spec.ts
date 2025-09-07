import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from '../services/auth.service';
import { VentureResponse } from '../../common/response/response';
import { User } from '../../users/schemas/user.schema';
import { Types } from 'mongoose';
import { UserRole } from '../../common/utils/constants';
import { RequestWithUser, JwtUser } from '../../common/interfaces/request.interface';
import { ChangePasswordDto, LoginDto, RegisterDto } from '../dto/auth.dto';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: AuthService;

  const mockUserId = new Types.ObjectId();
  const mockUser: Partial<User> = {
    _id: mockUserId,
    name: 'Test User',
    email: 'test@example.com',
    password: 'hashedPassword123',
    role: UserRole.STUDENT,
    preferredLanguage: 'en',
    enrolledCourses: [],
    createdCourses: [],
    toObject: jest.fn(() => ({
      _id: mockUserId,
      name: mockUser.name,
      email: mockUser.email,
      role: mockUser.role,
      preferredLanguage: mockUser.preferredLanguage,
      enrolledCourses: mockUser.enrolledCourses,
      createdCourses: mockUser.createdCourses,
    })),
  };

  const mockAuthService = {
    register: jest.fn(),
    login: jest.fn(),
    validateCredentials: jest.fn(),
    changePassword: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);
    
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('changePassword', () => {
    it('should successfully change password when correct credentials are provided', async () => {
      const mockJwtUser: JwtUser = {
        id: mockUserId.toString(),
        _id: mockUserId.toString(),
        email: 'test@example.com',
        name: 'Test User',
        role: 'student'
      };
      
      const req: Partial<RequestWithUser> = {
        user: mockJwtUser
      };
      
      const changePasswordDto: ChangePasswordDto = {
        currentPassword: 'currentPassword123',
        newPassword: 'newPassword456'
      };
      
      mockAuthService.changePassword.mockResolvedValue(true);
      
      const result = await controller.changePassword(req as RequestWithUser, changePasswordDto);
      
      expect(result).toBeInstanceOf(VentureResponse);
      expect(result.isSuccess).toBe(true);
      expect(result.data).toBe(true);
      
      expect(authService.changePassword).toHaveBeenCalledWith(
        mockUserId.toString(),
        changePasswordDto.currentPassword,
        changePasswordDto.newPassword
      );
    });

    it('should return failure when current password is incorrect', async () => {
      const mockJwtUser: JwtUser = {
        id: mockUserId.toString(),
        _id: mockUserId.toString(),
        email: 'test@example.com',
        name: 'Test User',
        role: 'student'
      };
      
      const req: Partial<RequestWithUser> = {
        user: mockJwtUser
      };
      
      const changePasswordDto: ChangePasswordDto = {
        currentPassword: 'wrongPassword',
        newPassword: 'newPassword456'
      };
      
      mockAuthService.changePassword.mockResolvedValue(false);
      
      const result = await controller.changePassword(req as RequestWithUser, changePasswordDto);
      
      expect(result).toBeInstanceOf(VentureResponse);
      expect(result.isSuccess).toBe(false);
      expect(result.errors).toContain('Current password is incorrect');
      
      expect(authService.changePassword).toHaveBeenCalledWith(
        mockUserId.toString(),
        changePasswordDto.currentPassword,
        changePasswordDto.newPassword
      );
    });

    it('should return failure when user is not authenticated', async () => {
      const req: Partial<RequestWithUser> = {
        user: null as any
      };
      
      const changePasswordDto: ChangePasswordDto = {
        currentPassword: 'currentPassword123',
        newPassword: 'newPassword456'
      };
      
      const result = await controller.changePassword(req as RequestWithUser, changePasswordDto);
      
      expect(result).toBeInstanceOf(VentureResponse);
      expect(result.isSuccess).toBe(false);
      expect(result.errors).toContain('User not authenticated');
      
      expect(authService.changePassword).not.toHaveBeenCalled();
    });

    it('should return failure when user ID is missing', async () => {
      const mockJwtUser: Partial<JwtUser> = {
        email: 'test@example.com',
        name: 'Test User',
        role: 'student'
      };
      
      const req: Partial<RequestWithUser> = {
        user: mockJwtUser as JwtUser
      };
      
      const changePasswordDto: ChangePasswordDto = {
        currentPassword: 'currentPassword123',
        newPassword: 'newPassword456'
      };
      
      const result = await controller.changePassword(req as RequestWithUser, changePasswordDto);
      
      expect(result).toBeInstanceOf(VentureResponse);
      expect(result.isSuccess).toBe(false);
      expect(result.errors).toContain('Invalid user ID');
      
      expect(authService.changePassword).not.toHaveBeenCalled();
    });

    it('should handle exceptions and return failure', async () => {
      const mockJwtUser: JwtUser = {
        id: mockUserId.toString(),
        _id: mockUserId.toString(),
        email: 'test@example.com',
        name: 'Test User',
        role: 'student'
      };
      
      const req: Partial<RequestWithUser> = {
        user: mockJwtUser
      };
      
      const changePasswordDto: ChangePasswordDto = {
        currentPassword: 'currentPassword123',
        newPassword: 'newPassword456'
      };
      
      const errorMessage = 'Database connection error';
      mockAuthService.changePassword.mockRejectedValue(new Error(errorMessage));
      
      const result = await controller.changePassword(req as RequestWithUser, changePasswordDto);
      
      expect(result).toBeInstanceOf(VentureResponse);
      expect(result.isSuccess).toBe(false);
      expect(result.errors).toContain(`Password change failed: ${errorMessage}`);
    });
  });
}); 
