/* eslint-disable @typescript-eslint/unbound-method */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
import * as bcrypt from 'bcrypt';

jest.mock('bcrypt', () => ({
  compareSync: jest.fn(),
  hash: jest.fn().mockReturnValue('password'),
}));

describe('AuthService', () => {
  let authService: AuthService;
  let mockUserService: any;
  let mockJwtService: any;

  beforeEach(async () => {
    mockUserService = {
      findOne: jest.fn().mockResolvedValue({ id: 1, username: 'test' }),
      findOneByEmail: jest.fn(),
      create: jest.fn().mockResolvedValue({
        id: 1,
        fullname: 'test user',
        email: 'test@email.com',
        password: 'password',
        neptunCode: 'ABC123',
      }),
      findById: jest.fn(),
    };

    mockJwtService = {
      signAsync: jest.fn().mockResolvedValue('token'),
      verify: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UserService, useValue: mockUserService },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(authService).toBeDefined();
  });

  describe('login', () => {
    it('should return null if user is not found', async () => {
      mockUserService.findOneByEmail.mockResolvedValue(null);
      const result = await authService.login('password', 'email@email.com');
      expect(result).toBeNull();
    });

    it('should return null if password is incorrect', async () => {
      mockUserService.findOneByEmail.mockResolvedValue({
        id: 1,
        password: 'password',
      });
      (bcrypt.compareSync as jest.Mock).mockReturnValue(false);

      const result = await authService.login('password', 'email@email.com');
      expect(result).toBeNull();
    });

    it('should return access token if login is successful', async () => {
      mockUserService.findOneByEmail.mockResolvedValue({
        id: 1,
        password: 'password',
        neptunCode: 'ABC123',
        role: 'user',
      });

      (bcrypt.compareSync as jest.Mock).mockReturnValue(true);

      const result = await authService.login('password', 'email@email.com');
      expect(result).toEqual({ access_token: 'token' });
    });
  });

  describe('register', () => {
    it('should hash the password with correct parameters', async () => {
      const bcryptHashSpy = jest.spyOn(bcrypt, 'hash');

      const result = await authService.register(
        'test user',
        'test@email.com',
        'password',
        'ABC123',
      );

      expect(bcryptHashSpy).toHaveBeenCalledWith('password', 10);
      expect(mockUserService.create).toHaveBeenCalledWith(
        'test user',
        'test@email.com',
        'password',
        'ABC123',
      );
      expect(result).toEqual({
        id: 1,
        fullname: 'test user',
        email: 'test@email.com',
        password: 'password',
        neptunCode: 'ABC123',
      });
    });

    it('should throw an error if userService.create fails', async () => {
      mockUserService.create.mockRejectedValue(new Error('Create error'));

      await expect(
        authService.register(
          'test user',
          'test@email.com',
          'password',
          'ABC123',
        ),
      ).rejects.toThrow('Create error');
    });
  });

  describe('validateUser', () => {
    it('should return null if token verification fails', async () => {
      jest.spyOn(mockJwtService, 'verify').mockImplementation(() => {
        throw new Error('Invalid token');
      });

      const result = await authService.validateUser('invalid');
      expect(result).toBeNull();
    });

    it('should return null if decoded token is null', async () => {
      jest.spyOn(mockJwtService, 'verify').mockReturnValue(null);

      const result = await authService.validateUser('token');
      expect(result).toBeNull();
    });

    it('should return null if user is not found', async () => {
      jest.spyOn(mockJwtService, 'verify').mockReturnValue({
        id: '1',
        neptunCode: 'ABC123',
        role: 'user',
      });
      mockUserService.findById.mockResolvedValue(null);

      const result = await authService.validateUser('token');
      expect(result).toBeNull();
    });

    it('should return the user if token is valid and user exists', async () => {
      const mockUser = {
        id: 1,
        fullname: 'test user',
        email: 'test@email.com',
        password: 'password',
        neptunCode: 'ABC123',
        role: 'user',
      };

      jest.spyOn(mockJwtService, 'verify').mockReturnValue({
        id: '1',
        neptunCode: 'ABC123',
        role: 'user',
      });
      mockUserService.findById.mockResolvedValue(mockUser);

      const result = await authService.validateUser('token');
      expect(result).toEqual(mockUser);
    });
  });

  describe('changePassword', () => {
    it('should log an error if the old password is incorrect', async () => {
      const mockUser = {
        id: 1,
        password: 'oldPassword',
      };

      jest.spyOn(authService, 'isPasswordCorrect').mockReturnValue(false);
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      await authService.changePassword(
        mockUser as any,
        'wrongOldPassword',
        'newPassword',
      );

      expect(authService.isPasswordCorrect).toHaveBeenCalledWith(
        'wrongOldPassword',
        'oldPassword',
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith('Invalid credentials');
    });

    it('should hash the new password and update it if the old password is correct', async () => {
      const mockUser = {
        id: 1,
        password: 'oldPassword',
      };

      jest.spyOn(authService, 'isPasswordCorrect').mockReturnValue(true);
      const bcryptHashSpy = jest.spyOn(bcrypt, 'hash');
      mockUserService.updatePassword = jest.fn().mockResolvedValue(true);

      const result = await authService.changePassword(
        mockUser as any,
        'correctOldPassword',
        'newPassword',
      );

      expect(authService.isPasswordCorrect).toHaveBeenCalledWith(
        'correctOldPassword',
        'oldPassword',
      );
      expect(bcryptHashSpy).toHaveBeenCalledWith('newPassword', 10);
      expect(mockUserService.updatePassword).toHaveBeenCalledWith(
        1,
        'password',
      );
      expect(result).toBe(true);
    });

    it('should throw an error if userService.updatePassword fails', async () => {
      const mockUser = {
        id: 1,
        password: 'oldPassword',
      };

      jest.spyOn(authService, 'isPasswordCorrect').mockReturnValue(true);
      jest.spyOn(bcrypt, 'hash');
      mockUserService.updatePassword = jest
        .fn()
        .mockRejectedValue(new Error('Update error'));

      await expect(
        authService.changePassword(
          mockUser as any,
          'correctOldPassword',
          'newPassword',
        ),
      ).rejects.toThrow('Update error');
    });
  });

  describe('getUsers', () => {
    it('should return a list of users', async () => {
      const mockUsers = [
        { id: 1, fullname: 'User1', email: 'user1@email.com' },
        { id: 2, fullname: 'User2', email: 'user2@email.com' },
      ];

      mockUserService.getAll = jest.fn().mockResolvedValue(mockUsers);

      const result = await authService.getUsers();

      expect(mockUserService.getAll).toHaveBeenCalled();
      expect(result).toEqual(mockUsers);
    });

    it('should throw an error if getAll fails', async () => {
      mockUserService.getAll = jest
        .fn()
        .mockRejectedValue(new Error('Failed to get users'));

      await expect(authService.getUsers()).rejects.toThrow(
        'Failed to get users',
      );
    });
  });

  describe('getUserById', () => {
    it('should return the user if found', async () => {
      const mockUser = {
        id: 1,
        fullname: 'User1',
        email: 'user1@email.com',
      };

      mockUserService.findById = jest.fn().mockResolvedValue(mockUser);

      const result = await authService.getUserById(1);

      expect(mockUserService.findById).toHaveBeenCalledWith(1);
      expect(result).toEqual(mockUser);
    });

    it('should return null if user is not found', async () => {
      mockUserService.findById = jest.fn().mockResolvedValue(null);

      const result = await authService.getUserById(1);

      expect(mockUserService.findById).toHaveBeenCalledWith(1);
      expect(result).toBeNull();
    });

    it('should throw an error if findById fails', async () => {
      mockUserService.findById = jest
        .fn()
        .mockRejectedValue(new Error('Failed to get user'));

      await expect(authService.getUserById(1)).rejects.toThrow(
        'Failed to get user',
      );
    });
  });

  describe('deleteUser', () => {
    it('should log an error if the user is not found', async () => {
      mockUserService.findById = jest.fn().mockResolvedValue(null);
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      const result = await authService.deleteUser(1);

      expect(mockUserService.findById).toHaveBeenCalledWith(1);
      expect(consoleErrorSpy).toHaveBeenCalledWith('User not found');
      expect(result).toBeUndefined();
    });

    it('should delete the user if found and return the user', async () => {
      const mockUser = {
        id: 1,
        fullname: 'User1',
        email: 'user1@email.com',
      };

      mockUserService.findById = jest.fn().mockResolvedValue(mockUser);
      mockUserService.delete = jest.fn().mockResolvedValue(true);

      const result = await authService.deleteUser(1);

      expect(mockUserService.findById).toHaveBeenCalledWith(1);
      expect(mockUserService.delete).toHaveBeenCalledWith(1);
      expect(result).toEqual(mockUser);
    });

    it('should throw an error if userService.delete fails', async () => {
      const mockUser = {
        id: 1,
        fullname: 'User1',
        email: 'user1@email.com',
      };

      mockUserService.findById = jest.fn().mockResolvedValue(mockUser);
      mockUserService.delete = jest
        .fn()
        .mockRejectedValue(new Error('Delete error'));

      await expect(authService.deleteUser(1)).rejects.toThrow('Delete error');
    });
  });

  describe('updateUser', () => {
    it('should update the user and return the updated data', async () => {
      const mockUserData = { fullname: 'Updated User' };
      const mockUpdatedUser = { id: 1, ...mockUserData };

      mockUserService.update = jest.fn().mockResolvedValue(mockUpdatedUser);

      const result = await authService.updateUser(1, mockUserData);

      expect(mockUserService.update).toHaveBeenCalledWith(1, mockUserData);
      expect(result).toEqual(mockUpdatedUser);
    });

    it('should log an error if userService.update fails', async () => {
      const mockUserData = { fullname: 'Updated User' };
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      mockUserService.update = jest
        .fn()
        .mockRejectedValue(new Error('Update error'));

      const result = await authService.updateUser(1, mockUserData);

      expect(mockUserService.update).toHaveBeenCalledWith(1, mockUserData);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Error updating user:',
        expect.any(Error),
      );
      expect(result).toBeUndefined();
    });
  });
});
