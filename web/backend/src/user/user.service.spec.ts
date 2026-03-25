/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import { Test, TestingModule } from '@nestjs/testing';
import { UserService } from './user.service';
import { getModelToken } from '@nestjs/sequelize';
import { User } from 'models/user.model';

describe('UserService', () => {
  let service: UserService;
  let userModel: any;

  const userArray = [
    {
      id: 1,
      fullname: 'user1',
      email: 'user1@email.com',
      neptunCode: 'ABC123',
      password: 'password',
    },
    {
      id: 2,
      fullname: 'user2',
      email: 'user2@email.com',
      neptunCode: 'QWE123',
      password: 'password',
    },
  ];

  const userModelMock = {
    findAll: jest.fn(),
    findByPk: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    destroy: jest.fn(),
    update: jest.fn(),
    reload: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: getModelToken(User),
          useValue: userModelMock,
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
    userModel = module.get(getModelToken(User));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getAll', () => {
    it('should return all users', async () => {
      userModel.findAll.mockResolvedValue(userArray);

      const result = await service.getAll();
      expect(result).toEqual(userArray);
      expect(userModel.findAll).toHaveBeenCalledTimes(1);
    });
  });

  describe('findById', () => {
    it('should return a user by ID if found', async () => {
      userModel.findByPk.mockResolvedValue(userArray[0]);

      const result = await service.findById(1);
      expect(result).toEqual(userArray[0]);
      expect(userModel.findByPk).toHaveBeenCalledWith(1);
    });

    it('should return null if user not found', async () => {
      userModel.findByPk.mockResolvedValue(null);

      await expect(service.findById(1)).resolves.toEqual(null);
      expect(userModel.findByPk).toHaveBeenCalledWith(1);
    });
  });

  describe('findOneByEmail', () => {
    it('should find a user by email', async () => {
      userModel.findOne.mockResolvedValue(userArray[0]);

      const result = await service.findOneByEmail('user1@email.com');
      expect(result).toEqual(userArray[0]);
      expect(userModel.findOne).toHaveBeenCalledWith({
        where: { email: 'user1@email.com' },
      });
    });
  });

  describe('findOneByNeptunCode', () => {
    it('should find a user by neptunCode', async () => {
      userModel.findOne.mockResolvedValue(userArray[1]);

      const result = await service.findOneByNeptunCode('QWE123');
      expect(result).toEqual(userArray[1]);
      expect(userModel.findOne).toHaveBeenCalledWith({
        where: { neptunCode: 'QWE123' },
      });
    });
  });

  describe('create', () => {
    it('should create a new user if email and neptunCode are unique', async () => {
      userModel.findOne.mockResolvedValueOnce(null).mockResolvedValueOnce(null);

      const userToCreate = userArray[0];
      userModel.create.mockResolvedValue(userToCreate);

      const result = await service.create(
        'user1',
        'user1@email.com',
        'password',
        'ABC123',
      );

      expect(userModel.create).toHaveBeenCalledWith({
        fullname: 'user1',
        email: 'user1@email.com',
        password: 'password',
        neptunCode: 'ABC123',
      });
      expect(result).toEqual(userToCreate);
    });

    it('should return a string array with email and neptun if email and neptun are already used', async () => {
      userModel.findOne
        .mockResolvedValueOnce(userArray[0])
        .mockResolvedValueOnce(userArray[0]);

      await expect(
        service.create('user1', 'user1@email.com', 'password', 'ABC123'),
      ).resolves.toEqual(['email', 'neptun']);
    });
  });

  describe('update', () => {
    it('should update a user successfully if found', async () => {
      const user = {
        ...userArray[0],
        update: jest.fn().mockResolvedValue(userArray[0]),
        reload: jest.fn().mockResolvedValue(userArray[0]),
      };
      userModel.findByPk.mockResolvedValue(user);

      const result = await service.update(1, { fullname: 'updated' });

      expect(user.update).toHaveBeenCalledWith({ fullname: 'updated' });
      expect(user.reload).toHaveBeenCalled();
      expect(result).toEqual(
        expect.objectContaining({
          id: userArray[0].id,
          fullname: userArray[0].fullname,
          email: userArray[0].email,
          neptunCode: userArray[0].neptunCode,
          password: userArray[0].password,
        }),
      );
    });

    it('should return null if user not found during update', async () => {
      userModel.findByPk.mockResolvedValue(null);

      await expect(service.update(0, { fullname: 'No User' })).resolves.toEqual(
        null,
      );
    });

    it('should return errors if email or neptunCode is already in use', async () => {
      const user = {
        ...userArray[0],
        update: jest.fn(),
        reload: jest.fn(),
      };
      userModel.findByPk.mockResolvedValue(user);
      userModel.findOne
        .mockResolvedValueOnce(userArray[1])
        .mockResolvedValueOnce(userArray[1]);

      const result = await service.update(1, {
        email: 'user2@email.com',
        neptunCode: 'QWE123',
      });

      expect(result).toEqual(['email', 'neptun']);
      expect(user.update).not.toHaveBeenCalled();
      expect(user.reload).not.toHaveBeenCalled();
    });

    it('should update a user if no conflicts exist', async () => {
      const user = {
        ...userArray[0],
        update: jest.fn().mockResolvedValue(userArray[0]),
        reload: jest.fn().mockResolvedValue(userArray[0]),
      };
      userModel.findByPk.mockResolvedValue(user);
      userModel.findOne.mockResolvedValue(null);

      const result = await service.update(1, { fullname: 'updated' });

      expect(user.update).toHaveBeenCalledWith({ fullname: 'updated' });
      expect(user.reload).toHaveBeenCalled();
      expect(result).toEqual(
        expect.objectContaining({
          id: userArray[0].id,
          fullname: userArray[0].fullname,
          email: userArray[0].email,
          neptunCode: userArray[0].neptunCode,
          password: userArray[0].password,
        }),
      );
    });

    it('should return null if user is not found', async () => {
      userModel.findByPk.mockResolvedValue(null);

      const result = await service.update(0, { fullname: 'noname' });

      expect(result).toBeNull();
      expect(userModel.findByPk).toHaveBeenCalledWith(0);
    });
  });

  describe('delete', () => {
    it('should delete a user if found', async () => {
      const user = { destroy: jest.fn().mockResolvedValue(undefined) };
      userModel.findByPk.mockResolvedValue(user);

      await service.delete(1);
      expect(user.destroy).toHaveBeenCalled();
    });

    it('should return undefined if user not found during delete', async () => {
      userModel.findByPk.mockResolvedValue(null);

      await expect(service.delete(0)).resolves.toEqual(undefined);
    });
  });

  describe('updatePassword', () => {
    it('should update user password', async () => {
      const user = {
        password: '',
        save: jest.fn().mockResolvedValue(undefined),
      };
      userModel.findByPk.mockResolvedValue(user);

      const result = await service.updatePassword(1, 'newpass');
      expect(user.password).toBe('newpass');
      expect(user.save).toHaveBeenCalled();
      expect(result).toEqual(user);
    });

    it('should return null if error occurs during password update', async () => {
      userModel.findByPk.mockRejectedValue(new Error('Error'));

      const result = await service.updatePassword(1, 'newpass');
      expect(result).toBeNull();
    });

    it('should return null if user not found during password update', async () => {
      userModel.findByPk.mockResolvedValue(null);

      const result = await service.updatePassword(0, 'newpass');
      expect(result).toBeNull();
    });
  });
});
