/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Test, TestingModule } from '@nestjs/testing';
import { GroupService } from './group.service';
import { GroupMemberService } from 'src/group-member/group-member.service';
import { GroupGateway } from './group.gateway';
import { getModelToken } from '@nestjs/sequelize';
import { Group } from 'models/group.model';

describe('GroupService', () => {
  let service: GroupService;

  const mockGroupModel = {
    findAll: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    destroy: jest.fn(),
    save: jest.fn(),
  };

  const mockGroupMemberService = {
    findOneByUser: jest.fn(),
    create: jest.fn(),
    remove: jest.fn(),
    isEmpty: jest.fn(),
  };

  const mockGroupGateway = {
    server: {
      to: jest.fn().mockReturnThis(),
      emit: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GroupService,
        {
          provide: getModelToken(Group),
          useValue: mockGroupModel,
        },
        {
          provide: GroupMemberService,
          useValue: mockGroupMemberService,
        },
        {
          provide: GroupGateway,
          useValue: mockGroupGateway,
        },
      ],
    }).compile();

    service = module.get<GroupService>(GroupService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getAll', () => {
    it('should return all groups', async () => {
      const mockGroups = [
        { id: 1, code: 'ABC123' },
        { id: 2, code: 'XYZ789' },
      ];
      mockGroupModel.findAll.mockResolvedValue(mockGroups);

      const result = await service.getAll();

      expect(mockGroupModel.findAll).toHaveBeenCalledTimes(1);
      expect(result).toEqual(mockGroups);
    });

    it('should throw an error if findAll fails', async () => {
      mockGroupModel.findAll.mockRejectedValue(new Error('Error'));

      await expect(service.getAll()).rejects.toThrow('Error');
      expect(mockGroupModel.findAll).toHaveBeenCalledTimes(1);
    });
  });

  describe('create', () => {
    it('should create a new group and return it if the user is not a member of any group', async () => {
      const userId = 1;
      const mockGroup = { id: 1, code: 'ABC123', save: jest.fn() };
      const mockGroupMember = { id: 1, userId, groupId: mockGroup.id };

      mockGroupMemberService.findOneByUser.mockResolvedValue(null);
      mockGroupModel.findOne.mockResolvedValue(null);
      mockGroupMemberService.create.mockResolvedValue(mockGroupMember);
      mockGroupModel.create.mockReturnValue(mockGroup);

      const result = await service.create(userId);

      expect(mockGroupMemberService.findOneByUser).toHaveBeenCalledWith(userId);
      expect(mockGroupModel.findOne).toHaveBeenCalledTimes(1);
      expect(mockGroupModel.create).toHaveBeenCalledTimes(1);
      expect(mockGroupMemberService.create).toHaveBeenCalledWith(
        userId,
        mockGroup.id,
      );
      expect(result).toEqual(mockGroup);
    });

    it('should throw an error if creating a group member fails', async () => {
      const userId = 1;
      const mockGroup = { id: 1, code: 'ABC123', save: jest.fn() };

      mockGroupMemberService.findOneByUser.mockResolvedValue(null);
      mockGroupModel.findOne.mockResolvedValue(null);
      mockGroupMemberService.create.mockResolvedValue(null);
      mockGroupModel.create.mockReturnValue(mockGroup);

      await expect(service.create(userId)).rejects.toThrow(
        'Failed to create group member',
      );

      expect(mockGroupMemberService.findOneByUser).toHaveBeenCalledWith(userId);
      expect(mockGroupModel.findOne).toHaveBeenCalledTimes(1);
      expect(mockGroupModel.create).toHaveBeenCalledTimes(1);
      expect(mockGroupMemberService.create).toHaveBeenCalledWith(
        userId,
        mockGroup.id,
      );
    });
  });

  describe('getUserGroup', () => {
    it('should return null if the user is not a member of any group', async () => {
      const userId = 1;

      mockGroupMemberService.findOneByUser.mockResolvedValue(null);

      const result = await service.getUserGroup(userId);

      expect(mockGroupMemberService.findOneByUser).toHaveBeenCalledWith(userId);
      expect(mockGroupModel.findOne).not.toHaveBeenCalled();
      expect(result).toBeNull();
    });

    it('should throw an error if an exception occurs', async () => {
      const userId = 1;

      mockGroupMemberService.findOneByUser.mockRejectedValue(
        new Error('Unexpected error'),
      );

      await expect(service.getUserGroup(userId)).rejects.toThrow(
        'Unexpected error',
      );

      expect(mockGroupMemberService.findOneByUser).toHaveBeenCalledWith(userId);
      expect(mockGroupModel.findOne).not.toHaveBeenCalled();
    });
  });

  describe('create', () => {
    it('should return an existing group if the user is already a member of a group', async () => {
      const userId = 1;
      const mockGroupMember = { id: 1, groupId: 1 };
      const mockGroup = { id: 1, code: 'ABC123' };

      mockGroupMemberService.findOneByUser.mockResolvedValue(mockGroupMember);
      mockGroupModel.findOne.mockResolvedValue(mockGroup);

      const result = await service.create(userId);

      expect(mockGroupMemberService.findOneByUser).toHaveBeenCalledWith(userId);
      expect(mockGroupModel.findOne).toHaveBeenCalledWith({
        where: { id: mockGroupMember.groupId },
      });
      expect(result).toEqual(mockGroup);
    });

    it('should generate a unique code and create a new group if the user is not a member of any group', async () => {
      const userId = 1;
      const mockGroup = { id: 1, code: 'ABC123', save: jest.fn() };
      const mockGroupMember = { id: 1, userId, groupId: mockGroup.id };

      mockGroupMemberService.findOneByUser.mockResolvedValue(null);
      mockGroupModel.findOne.mockResolvedValueOnce(null);
      mockGroupMemberService.create.mockResolvedValue(mockGroupMember);
      mockGroupModel.create.mockResolvedValue(mockGroup);

      const result = await service.create(userId);

      expect(mockGroupMemberService.findOneByUser).toHaveBeenCalledWith(userId);
      expect(mockGroupModel.findOne).toHaveBeenCalledTimes(1);
      expect(mockGroupModel.create).toHaveBeenCalledWith({
        code: expect.any(String),
      });
      expect(mockGroupMemberService.create).toHaveBeenCalledWith(
        userId,
        mockGroup.id,
      );
      expect(result).toEqual(mockGroup);
    });

    it('should retry generating a unique code if the generated code already exists', async () => {
      const userId = 1;
      const mockGroup = { id: 1, code: 'ABC123', save: jest.fn() };
      const mockGroupMember = { id: 1, userId, groupId: mockGroup.id };

      mockGroupMemberService.findOneByUser.mockResolvedValue(null);
      mockGroupModel.findOne
        .mockResolvedValueOnce({ id: 2, code: 'AAA111' })
        .mockResolvedValueOnce(null);
      mockGroupMemberService.create.mockResolvedValue(mockGroupMember);
      mockGroupModel.create.mockResolvedValue(mockGroup);

      const result = await service.create(userId);

      expect(mockGroupModel.findOne).toHaveBeenCalledTimes(2);
      expect(mockGroupModel.create).toHaveBeenCalledWith({
        code: expect.any(String),
      });
      expect(result).toEqual(mockGroup);
    });

    it('should throw an error if creating a group member fails', async () => {
      const userId = 1;
      const mockGroup = { id: 1, code: 'XXX000', save: jest.fn() };

      mockGroupMemberService.findOneByUser.mockResolvedValue(null);
      mockGroupModel.findOne.mockResolvedValue(null);
      mockGroupModel.create.mockResolvedValue(mockGroup);
      mockGroupMemberService.create.mockResolvedValue(null);

      await expect(service.create(userId)).rejects.toThrow(
        'Failed to create group member',
      );

      expect(mockGroupMemberService.findOneByUser).toHaveBeenCalledWith(userId);
      expect(mockGroupModel.create).toHaveBeenCalledWith({
        code: expect.any(String),
      });
    });
    it('should return the group if the user is a member of a group', async () => {
      const userId = 1;
      const mockGroupMember = { id: 1, groupId: 1 };
      const mockGroup = { id: 1, code: 'ABC123' };

      mockGroupMemberService.findOneByUser.mockResolvedValue(mockGroupMember);
      mockGroupModel.findOne.mockResolvedValue(mockGroup);

      const result = await service.getUserGroup(userId);

      expect(mockGroupMemberService.findOneByUser).toHaveBeenCalledWith(userId);
      expect(mockGroupModel.findOne).toHaveBeenCalledWith({
        where: { id: mockGroupMember.groupId },
      });
      expect(result).toEqual(mockGroup);
    });
  });

  describe('getGroupByCode', () => {
    it('should return the group with the given code', async () => {
      const code = 'ABC123';
      const mockGroup = { id: 1, code };

      mockGroupModel.findOne.mockResolvedValue(mockGroup);

      const result = await service.getGroupByCode(code);

      expect(mockGroupModel.findOne).toHaveBeenCalledWith({
        where: { code },
      });
      expect(result).toEqual(mockGroup);
    });

    it('should return null if no group is found with the given code', async () => {
      const code = 'ASD876';

      mockGroupModel.findOne.mockResolvedValue(null);

      const result = await service.getGroupByCode(code);

      expect(mockGroupModel.findOne).toHaveBeenCalledWith({
        where: { code },
      });
      expect(result).toBeNull();
    });

    it('should throw an error if an exception occurs', async () => {
      const code = '000000';

      mockGroupModel.findOne.mockRejectedValue(new Error('Error'));

      await expect(service.getGroupByCode(code)).rejects.toThrow('Error');

      expect(mockGroupModel.findOne).toHaveBeenCalledWith({
        where: { code },
      });
    });
  });

  describe('join', () => {
    it('should create a group member and emit a userJoined event', async () => {
      const userId = 1;
      const groupId = 1;
      const mockGroupMember = { id: 1, userId, groupId };

      mockGroupMemberService.create.mockResolvedValue(mockGroupMember);

      const result = await service.join(userId, groupId);

      expect(mockGroupMemberService.create).toHaveBeenCalledWith(
        userId,
        groupId,
      );
      expect(mockGroupGateway.server.to).toHaveBeenCalledWith(
        groupId.toString(),
      );
      expect(mockGroupGateway.server.emit).toHaveBeenCalledWith('userJoined', {
        userId,
      });
      expect(result).toEqual(mockGroupMember);
    });

    it('should throw an error if creating a group member fails', async () => {
      const userId = 1;
      const groupId = 1;

      mockGroupMemberService.create.mockResolvedValue(null);

      await expect(service.join(userId, groupId)).rejects.toThrow(
        'Failed to create group member',
      );

      expect(mockGroupMemberService.create).toHaveBeenCalledWith(
        userId,
        groupId,
      );
      expect(mockGroupGateway.server.to).not.toHaveBeenCalled();
      expect(mockGroupGateway.server.emit).not.toHaveBeenCalled();
    });

    it('should throw an error if an exception occurs', async () => {
      const userId = 1;
      const groupId = 1;

      mockGroupMemberService.create.mockRejectedValue(
        new Error('Unexpected error'),
      );

      await expect(service.join(userId, groupId)).rejects.toThrow(
        'Unexpected error',
      );

      expect(mockGroupMemberService.create).toHaveBeenCalledWith(
        userId,
        groupId,
      );
      expect(mockGroupGateway.server.to).not.toHaveBeenCalled();
      expect(mockGroupGateway.server.emit).not.toHaveBeenCalled();
    });
  });

  describe('leave', () => {
    it('should remove the group member and delete the group if it is empty', async () => {
      const userId = 1;
      const groupId = 1;
      const mockGroupMember = { id: 1, groupId };

      mockGroupMemberService.findOneByUser.mockResolvedValue(mockGroupMember);
      mockGroupMemberService.remove.mockResolvedValue(undefined);
      mockGroupMemberService.isEmpty.mockResolvedValue(true);
      mockGroupModel.destroy.mockResolvedValue(1);

      await service.leave(userId);

      expect(mockGroupMemberService.findOneByUser).toHaveBeenCalledWith(userId);
      expect(mockGroupMemberService.remove).toHaveBeenCalledWith(
        mockGroupMember.id,
      );
      expect(mockGroupMemberService.isEmpty).toHaveBeenCalledWith(groupId);
      expect(mockGroupModel.destroy).toHaveBeenCalledWith({
        where: { id: groupId },
      });
    });

    it('should remove the group member but not delete the group if it is not empty', async () => {
      const userId = 1;
      const groupId = 1;
      const mockGroupMember = { id: 1, groupId };

      mockGroupMemberService.findOneByUser.mockResolvedValue(mockGroupMember);
      mockGroupMemberService.remove.mockResolvedValue(undefined);
      mockGroupMemberService.isEmpty.mockResolvedValue(false);

      await service.leave(userId);

      expect(mockGroupMemberService.findOneByUser).toHaveBeenCalledWith(userId);
      expect(mockGroupMemberService.remove).toHaveBeenCalledWith(
        mockGroupMember.id,
      );
      expect(mockGroupMemberService.isEmpty).toHaveBeenCalledWith(groupId);
      expect(mockGroupModel.destroy).not.toHaveBeenCalled();
    });

    it('should do nothing if the user is not a member of any group', async () => {
      const userId = 1;

      mockGroupMemberService.findOneByUser.mockResolvedValue(null);

      await service.leave(userId);

      expect(mockGroupMemberService.findOneByUser).toHaveBeenCalledWith(userId);
      expect(mockGroupMemberService.remove).not.toHaveBeenCalled();
      expect(mockGroupMemberService.isEmpty).not.toHaveBeenCalled();
      expect(mockGroupModel.destroy).not.toHaveBeenCalled();
    });

    it('should throw an error if an exception occurs', async () => {
      const userId = 1;

      mockGroupMemberService.findOneByUser.mockRejectedValue(
        new Error('Unexpected error'),
      );

      await expect(service.leave(userId)).rejects.toThrow('Unexpected error');

      expect(mockGroupMemberService.findOneByUser).toHaveBeenCalledWith(userId);
      expect(mockGroupMemberService.remove).not.toHaveBeenCalled();
      expect(mockGroupMemberService.isEmpty).not.toHaveBeenCalled();
      expect(mockGroupModel.destroy).not.toHaveBeenCalled();
    });
  });

  describe('isEmpty', () => {
    it('should return true if the group is empty', async () => {
      const groupId = 1;

      mockGroupMemberService.isEmpty.mockResolvedValue(true);

      const result = await service.isEmpty(groupId);

      expect(mockGroupMemberService.isEmpty).toHaveBeenCalledWith(groupId);
      expect(result).toBe(true);
    });

    it('should return false if the group is not empty', async () => {
      const groupId = 1;

      mockGroupMemberService.isEmpty.mockResolvedValue(false);

      const result = await service.isEmpty(groupId);

      expect(mockGroupMemberService.isEmpty).toHaveBeenCalledWith(groupId);
      expect(result).toBe(false);
    });

    it('should throw an error if an exception occurs', async () => {
      const groupId = 1;

      mockGroupMemberService.isEmpty.mockRejectedValue(
        new Error('Unexpected error'),
      );

      await expect(service.isEmpty(groupId)).rejects.toThrow(
        'Unexpected error',
      );

      expect(mockGroupMemberService.isEmpty).toHaveBeenCalledWith(groupId);
    });
  });
});
