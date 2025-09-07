import { Test, TestingModule } from '@nestjs/testing';
import { UserController } from './user.controller';
import { UserService } from '../services/user.service';
import { VentureResponse } from '../../common/response/response';
import { User } from '../schemas/user.schema';
import { Types } from 'mongoose';
import { UserRole } from '../../common/utils/constants';
import { RequestWithUser, JwtUser } from '../../common/interfaces/request.interface';

describe('UserController', () => {
  let controller: UserController;
  let userService: UserService;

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

  const mockProfessorId = new Types.ObjectId();
  const mockProfessor: Partial<User> = {
    _id: mockProfessorId,
    name: 'Professor User',
    email: 'professor@example.com',
    password: 'hashedPassword123',
    role: UserRole.PROFESSOR,
    preferredLanguage: 'en',
    enrolledCourses: [],
    createdCourses: [new Types.ObjectId(), new Types.ObjectId()],
    toObject: jest.fn(() => ({
      _id: mockProfessorId,
      name: mockProfessor.name,
      email: mockProfessor.email,
      role: mockProfessor.role,
      preferredLanguage: mockProfessor.preferredLanguage,
      enrolledCourses: mockProfessor.enrolledCourses,
      createdCourses: mockProfessor.createdCourses,
    })),
  };

  const mockUserArray = [mockUser, mockProfessor];

  const mockUserService = {
    findAll: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserController],
      providers: [
        {
          provide: UserService,
          useValue: mockUserService,
        },
      ],
    }).compile();

    controller = module.get<UserController>(UserController);
    userService = module.get<UserService>(UserService);
    
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getAllUsers', () => {
    it('should return an array of users', async () => {
      mockUserService.findAll.mockResolvedValue(mockUserArray);
      
      const result = await controller.getAllUsers();
      
      expect(result).toBeInstanceOf(VentureResponse);
      expect(result.isSuccess).toBe(true);
      expect(Array.isArray(result.data)).toBe(true);
      expect(userService.findAll).toHaveBeenCalled();
    });

    it('should handle errors', async () => {
      const errorMessage = 'Database connection error';
      mockUserService.findAll.mockRejectedValue(new Error(errorMessage));
      
      const result = await controller.getAllUsers();
      
      expect(result).toBeInstanceOf(VentureResponse);
      expect(result.isSuccess).toBe(false);
      expect(result.errors).toContain(`Failed to get users: ${errorMessage}`);
    });
  });

  describe('getUserById', () => {
    it('should return a user when user exists', async () => {
      const userId = mockUserId.toString();
      mockUserService.findById.mockResolvedValue(mockUser);
      
      const result = await controller.getUserById(userId);
      
      expect(result).toBeInstanceOf(VentureResponse);
      expect(result.isSuccess).toBe(true);
      if (result.data && result.data.user) {
        expect(result.data.user._id).toEqual(mockUserId);
        expect(result.data.user.name).toEqual(mockUser.name);
      }
      expect(userService.findById).toHaveBeenCalledWith(userId);
    });

    it('should return failure when user does not exist', async () => {
      const userId = new Types.ObjectId().toString();
      mockUserService.findById.mockResolvedValue(null);
      
      const result = await controller.getUserById(userId);
      
      expect(result).toBeInstanceOf(VentureResponse);
      expect(result.isSuccess).toBe(false);
      expect(result.errors).toContain('User not found');
    });

    it('should handle errors', async () => {
      const userId = mockUserId.toString();
      const errorMessage = 'Database error';
      mockUserService.findById.mockRejectedValue(new Error(errorMessage));
      
      const result = await controller.getUserById(userId);
      
      expect(result).toBeInstanceOf(VentureResponse);
      expect(result.isSuccess).toBe(false);
      expect(result.errors).toContain(`Failed to get user: ${errorMessage}`);
    });
  });

  describe('getProfile', () => {
    it('should return user profile for authenticated user', async () => {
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
      
      mockUserService.findById.mockResolvedValue(mockUser);
      
      const result = await controller.getProfile(req as RequestWithUser);
      
      expect(result).toBeInstanceOf(VentureResponse);
      expect(result.isSuccess).toBe(true);
      if (result.data && result.data.user) {
        expect(result.data.user.email).toEqual(mockUser.email);
      }
      expect(userService.findById).toHaveBeenCalledWith(mockUserId.toString());
    });

    it('should return failure when user is not found', async () => {
      const nonExistentId = new Types.ObjectId().toString();
      const mockJwtUser: JwtUser = {
        id: nonExistentId,
        _id: nonExistentId,
        email: 'test@example.com',
        name: 'Test',
        role: 'student'
      };
      
      const req: Partial<RequestWithUser> = {
        user: mockJwtUser
      };
      
      mockUserService.findById.mockResolvedValue(null);
      
      const result = await controller.getProfile(req as RequestWithUser);
      
      expect(result).toBeInstanceOf(VentureResponse);
      expect(result.isSuccess).toBe(false);
      expect(result.errors).toContain('User not found');
    });
  });

  describe('getProfessorDashboard', () => {
    it('should return professor dashboard data', async () => {
      const mockJwtUser: JwtUser = {
        id: mockProfessorId.toString(),
        _id: mockProfessorId.toString(),
        email: 'professor@example.com',
        name: 'Professor User',
        role: 'professor'
      };
      
      const req: Partial<RequestWithUser> = {
        user: mockJwtUser
      };
      
      mockUserService.findById.mockResolvedValue(mockProfessor);
      
      const result = await controller.getProfessorDashboard(req as RequestWithUser);
      
      expect(result).toBeInstanceOf(VentureResponse);
      expect(result.isSuccess).toBe(true);
      if (result.data && result.data.user) {
        expect(result.data.user.role).toEqual(UserRole.PROFESSOR);
        expect(Array.isArray(result.data.user.createdCourses)).toBe(true);
      }
    });

    it('should return failure when professor is not found', async () => {
      const nonExistentId = new Types.ObjectId().toString();
      const mockJwtUser: JwtUser = {
        id: nonExistentId,
        _id: nonExistentId,
        email: 'prof@example.com',
        name: 'Prof',
        role: 'professor'
      };
      
      const req: Partial<RequestWithUser> = {
        user: mockJwtUser
      };
      
      mockUserService.findById.mockResolvedValue(null);
      
      const result = await controller.getProfessorDashboard(req as RequestWithUser);
      
      expect(result).toBeInstanceOf(VentureResponse);
      expect(result.isSuccess).toBe(false);
      expect(result.errors).toContain('User not found');
    });
  });

  describe('getStudentDashboard', () => {
    it('should return student dashboard data', async () => {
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
      
      mockUserService.findById.mockResolvedValue(mockUser);
      
      const result = await controller.getStudentDashboard(req as RequestWithUser);
      
      expect(result).toBeInstanceOf(VentureResponse);
      expect(result.isSuccess).toBe(true);
      if (result.data && result.data.user) {
        expect(result.data.user.role).toEqual(UserRole.STUDENT);
        expect(result.data.user).toHaveProperty('enrolledCourses');
      }
    });

    it('should return failure when student is not found', async () => {
      const nonExistentId = new Types.ObjectId().toString();
      const mockJwtUser: JwtUser = {
        id: nonExistentId,
        _id: nonExistentId,
        email: 'student@example.com',
        name: 'Student',
        role: 'student'
      };
      
      const req: Partial<RequestWithUser> = {
        user: mockJwtUser
      };
      
      mockUserService.findById.mockResolvedValue(null);
      
      const result = await controller.getStudentDashboard(req as RequestWithUser);
      
      expect(result).toBeInstanceOf(VentureResponse);
      expect(result.isSuccess).toBe(false);
      expect(result.errors).toContain('User not found');
    });
  });
}); 
