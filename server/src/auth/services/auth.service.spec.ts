import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UserService } from '../../users/services/user.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { User } from '../../users/schemas/user.schema';
import { Types } from 'mongoose';
import { UserRole } from '../../common/utils/constants';
import * as bcrypt from 'bcrypt';

jest.mock('bcrypt');

describe('AuthService', () => {
  let service: AuthService;
  let userService: UserService;
  let jwtService: JwtService;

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

  const mockUserService = {
    findById: jest.fn(),
    findByEmail: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn(() => 'mock.jwt.token'),
  };

  const mockConfigService = {
    get: jest.fn((key: string) => {
      if (key === 'JWT_SECRET') return 'test-secret';
      if (key === 'JWT_EXPIRATION') return '1h';
      return null;
    }),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UserService,
          useValue: mockUserService,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    userService = module.get<UserService>(UserService);
    jwtService = module.get<JwtService>(JwtService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('changePassword', () => {
    it('should successfully change password when current password is correct', async () => {
      mockUserService.findById.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      mockUserService.update.mockResolvedValue({
        ...mockUser,
        password: 'newHashedPassword',
      });

      const result = await service.changePassword(
        mockUserId.toString(),
        'currentPassword',
        'newPassword'
      );

      expect(result).toBe(true);
      expect(userService.findById).toHaveBeenCalledWith(mockUserId.toString());
      expect(bcrypt.compare).toHaveBeenCalledWith('currentPassword', mockUser.password);
      expect(userService.update).toHaveBeenCalledWith(
        mockUserId.toString(), 
        { password: 'newPassword' }
      );
    });

    it('should return false when user is not found', async () => {
      mockUserService.findById.mockResolvedValue(null);

      const result = await service.changePassword(
        'nonexistentId',
        'currentPassword',
        'newPassword'
      );

      expect(result).toBe(false);
      expect(userService.findById).toHaveBeenCalledWith('nonexistentId');
      expect(bcrypt.compare).not.toHaveBeenCalled();
      expect(userService.update).not.toHaveBeenCalled();
    });

    it('should return false when current password is incorrect', async () => {
      mockUserService.findById.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      const result = await service.changePassword(
        mockUserId.toString(),
        'wrongPassword',
        'newPassword'
      );

      expect(result).toBe(false);
      expect(userService.findById).toHaveBeenCalledWith(mockUserId.toString());
      expect(bcrypt.compare).toHaveBeenCalledWith('wrongPassword', mockUser.password);
      expect(userService.update).not.toHaveBeenCalled();
    });

    it('should handle exceptions and return false', async () => {
      mockUserService.findById.mockRejectedValue(new Error('Database error'));
      
      try {
        await service.changePassword(
          mockUserId.toString(),
          'currentPassword',
          'newPassword'
        );
        fail('Expected method to throw');
      } catch (error) {
        expect(error).toBeDefined();
        expect(error.message).toContain('Database error');
      }
      
      expect(userService.findById).toHaveBeenCalledWith(mockUserId.toString());
    });
  });
}); 
