import { Test, TestingModule } from '@nestjs/testing';
import { UserService } from './user.service';
import { UserRepository } from '../repositories/user.repository';
import { User } from '../schemas/user.schema';
import { Types } from 'mongoose';
import { UserRole } from '../../common/utils/constants';
import * as bcrypt from 'bcrypt';

jest.mock('bcrypt', () => ({
  genSalt: jest.fn(),
  hash: jest.fn(),
}));

describe('UserService', () => {
  let service: UserService;
  let repository: UserRepository;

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
  };

  const mockUserRepository = {
    findAll: jest.fn(),
    findById: jest.fn(),
    findByEmail: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: UserRepository,
          useValue: mockUserRepository,
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
    repository = module.get<UserRepository>(UserRepository);
    
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return an array of users', async () => {
      mockUserRepository.findAll.mockResolvedValue([mockUser]);
      
      const result = await service.findAll();
      
      expect(result).toEqual([mockUser]);
      expect(repository.findAll).toHaveBeenCalled();
    });
  });

  describe('findByEmail', () => {
    it('should return a user when the email exists', async () => {
      mockUserRepository.findByEmail.mockResolvedValue(mockUser);
      
      const result = await service.findByEmail('test@example.com');
      
      expect(result).toEqual(mockUser);
      expect(repository.findByEmail).toHaveBeenCalledWith('test@example.com');
    });

    it('should return null when the email does not exist', async () => {
      mockUserRepository.findByEmail.mockResolvedValue(null);
      
      const result = await service.findByEmail('nonexistent@example.com');
      
      expect(result).toBeNull();
      expect(repository.findByEmail).toHaveBeenCalledWith('nonexistent@example.com');
    });
  });

  describe('findById', () => {
    it('should return a user when the id exists', async () => {
      const userId = mockUserId.toString();
      mockUserRepository.findById.mockResolvedValue(mockUser);
      
      const result = await service.findById(userId);
      
      expect(result).toEqual(mockUser);
      expect(repository.findById).toHaveBeenCalledWith(userId);
    });

    it('should return null when the id does not exist', async () => {
      const nonExistentId = new Types.ObjectId().toString();
      mockUserRepository.findById.mockResolvedValue(null);
      
      const result = await service.findById(nonExistentId);
      
      expect(result).toBeNull();
      expect(repository.findById).toHaveBeenCalledWith(nonExistentId);
    });
  });

  describe('create', () => {
    it('should hash the password and create a new user', async () => {
      const userData = {
        name: 'New User',
        email: 'new@example.com',
        password: 'plainPassword123',
        role: UserRole.STUDENT,
      };
      
      const hashedPassword = 'hashedPassword456';
      
      (bcrypt.genSalt as jest.Mock).mockResolvedValue('salt');
      (bcrypt.hash as jest.Mock).mockResolvedValue(hashedPassword);
      
      const savedUser = { ...userData, password: hashedPassword, _id: new Types.ObjectId() };
      mockUserRepository.create.mockResolvedValue(savedUser);
      
      const result = await service.create(userData);
      
      expect(bcrypt.genSalt).toHaveBeenCalledWith(10);
      expect(bcrypt.hash).toHaveBeenCalled();
      expect(repository.create).toHaveBeenCalledWith({
        ...userData,
        password: hashedPassword,
      });
      expect(result).toEqual(savedUser);
    });

    it('should create a user without hashing if no password is provided', async () => {
      const userData = {
        name: 'New User',
        email: 'new@example.com',
        role: UserRole.STUDENT,
      };
      
      const savedUser = { ...userData, _id: new Types.ObjectId() };
      mockUserRepository.create.mockResolvedValue(savedUser);
      
      const result = await service.create(userData);
      
      expect(bcrypt.genSalt).not.toHaveBeenCalled();
      expect(bcrypt.hash).not.toHaveBeenCalled();
      expect(repository.create).toHaveBeenCalledWith(userData);
      expect(result).toEqual(savedUser);
    });
  });

  describe('update', () => {
    it('should hash the password and update the user', async () => {
      const userId = mockUserId.toString();
      const updateData = {
        name: 'Updated Name',
        password: 'newPassword123',
      };
      
      const hashedPassword = 'newHashedPassword456';
      
      (bcrypt.genSalt as jest.Mock).mockResolvedValue('salt');
      (bcrypt.hash as jest.Mock).mockResolvedValue(hashedPassword);
      
      const updatedUser = { 
        ...mockUser, 
        name: updateData.name, 
        password: hashedPassword 
      };
      mockUserRepository.update.mockResolvedValue(updatedUser);
      
      const result = await service.update(userId, updateData);
      
      expect(bcrypt.genSalt).toHaveBeenCalledWith(10);
      expect(bcrypt.hash).toHaveBeenCalled();
      expect(repository.update).toHaveBeenCalledWith(userId, {
        ...updateData,
        password: hashedPassword,
      });
      expect(result).toEqual(updatedUser);
    });

    it('should update user without hashing if no password is provided', async () => {
      const userId = mockUserId.toString();
      const updateData = {
        name: 'Updated Name',
      };
      
      const updatedUser = { ...mockUser, name: updateData.name };
      mockUserRepository.update.mockResolvedValue(updatedUser);
      
      const result = await service.update(userId, updateData);
      
      expect(bcrypt.genSalt).not.toHaveBeenCalled();
      expect(bcrypt.hash).not.toHaveBeenCalled();
      expect(repository.update).toHaveBeenCalledWith(userId, updateData);
      expect(result).toEqual(updatedUser);
    });

    it('should return null when user is not found', async () => {
      const nonExistentId = new Types.ObjectId().toString();
      const updateData = { name: 'Updated Name' };
      
      mockUserRepository.update.mockResolvedValue(null);
      
      const result = await service.update(nonExistentId, updateData);
      
      expect(repository.update).toHaveBeenCalledWith(nonExistentId, updateData);
      expect(result).toBeNull();
    });
  });
}); 
