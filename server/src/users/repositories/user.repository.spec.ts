import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { UserRepository } from './user.repository';
import { User } from '../schemas/user.schema';
import { UserRole } from '../../common/utils/constants';

describe('UserRepository', () => {
  let repository: UserRepository;
  let model: Model<User>;

  const mockUserId = new Types.ObjectId();
  const mockUser = {
    _id: mockUserId,
    name: 'Test User',
    email: 'test@example.com',
    password: 'hashedPassword123',
    role: UserRole.STUDENT,
    preferredLanguage: 'en',
    enrolledCourses: [],
    createdCourses: [],
  };

  const mockModel = {
    find: jest.fn(),
    findOne: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    new: jest.fn(),
    save: jest.fn(),
    exec: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserRepository,
        {
          provide: getModelToken(User.name),
          useValue: mockModel,
        },
      ],
    }).compile();

    repository = module.get<UserRepository>(UserRepository);
    model = module.get<Model<User>>(getModelToken(User.name));
    
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(repository).toBeDefined();
  });

  describe('findAll', () => {
    it('should return all users', async () => {
      const mockUsers = [mockUser];
      mockModel.find.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockUsers),
      });
      
      const result = await repository.findAll();
      
      expect(result).toEqual(mockUsers);
      expect(mockModel.find).toHaveBeenCalled();
    });
  });

  describe('findByEmail', () => {
    it('should find a user by email', async () => {
      mockModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockUser),
      });
      
      const result = await repository.findByEmail('test@example.com');
      
      expect(result).toEqual(mockUser);
      expect(mockModel.findOne).toHaveBeenCalledWith({ email: 'test@example.com' });
    });

    it('should return null if user is not found', async () => {
      mockModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });
      
      const result = await repository.findByEmail('nonexistent@example.com');
      
      expect(result).toBeNull();
      expect(mockModel.findOne).toHaveBeenCalledWith({ email: 'nonexistent@example.com' });
    });
  });

  describe('findById', () => {
    it('should find a user by id', async () => {
      mockModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockUser),
      });
      
      const result = await repository.findById(mockUserId.toString());
      
      expect(result).toEqual(mockUser);
      expect(mockModel.findById).toHaveBeenCalledWith(mockUserId.toString());
    });

    it('should return null if user is not found', async () => {
      mockModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });
      
      const nonExistentId = new Types.ObjectId().toString();
      const result = await repository.findById(nonExistentId);
      
      expect(result).toBeNull();
      expect(mockModel.findById).toHaveBeenCalledWith(nonExistentId);
    });
  });

  describe('update', () => {
    it('should update a user', async () => {
      const updatedUser = { ...mockUser, name: 'Updated Name' };
      mockModel.findByIdAndUpdate.mockReturnValue({
        exec: jest.fn().mockResolvedValue(updatedUser),
      });
      
      const updateData = { name: 'Updated Name' };
      const result = await repository.update(mockUserId.toString(), updateData);
      
      expect(result).toEqual(updatedUser);
      expect(mockModel.findByIdAndUpdate).toHaveBeenCalledWith(
        mockUserId.toString(),
        updateData,
        { new: true }
      );
    });

    it('should return null if user to update is not found', async () => {
      mockModel.findByIdAndUpdate.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });
      
      const nonExistentId = new Types.ObjectId().toString();
      const updateData = { name: 'Updated Name' };
      const result = await repository.update(nonExistentId, updateData);
      
      expect(result).toBeNull();
      expect(mockModel.findByIdAndUpdate).toHaveBeenCalledWith(
        nonExistentId,
        updateData,
        { new: true }
      );
    });
  });

  describe('create', () => {
    it('should create a new user', async () => {
      const newUser = {
        name: 'New User',
        email: 'new@example.com',
        password: 'hashedPassword',
        role: UserRole.STUDENT,
      };
      
      const savedUser = { ...newUser, _id: new Types.ObjectId() };
      
      const save = jest.fn().mockResolvedValue(savedUser);
      (repository as any).userModel = jest.fn().mockImplementation(() => ({
        save,
      }));
      
      const result = await repository.create(newUser);
      
      expect(result).toEqual(savedUser);
      expect((repository as any).userModel).toHaveBeenCalledWith(newUser);
      expect(save).toHaveBeenCalled();
    });
  });
}); 
