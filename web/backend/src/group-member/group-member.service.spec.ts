import { Test, TestingModule } from '@nestjs/testing';
import { GroupMemberService } from './group-member.service';
import { getModelToken } from '@nestjs/sequelize';
import { GroupMember } from 'models/groupMember.model';

describe('GroupMemberService', () => {
  let service: GroupMemberService;

  const mockGroupMemberModel = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    destroy: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GroupMemberService,
        {
          provide: getModelToken(GroupMember),
          useValue: mockGroupMemberModel,
        },
      ],
    }).compile();

    service = module.get<GroupMemberService>(GroupMemberService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a group member successfully', async () => {
      const userId = 1;
      const groupId = 2;
      const createdGroupMember = { id: 1, userId, groupId };

      mockGroupMemberModel.create.mockResolvedValue(createdGroupMember);

      const result = await service.create(userId, groupId);

      expect(mockGroupMemberModel.create).toHaveBeenCalledWith({
        groupId,
        userId,
      });
      expect(result).toEqual(createdGroupMember);
    });

    it('should handle errors when creating a group member', async () => {
      const userId = 1;
      const groupId = 2;

      mockGroupMemberModel.create.mockRejectedValue(
        new Error('Database error'),
      );

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      const result = await service.create(userId, groupId);

      expect(mockGroupMemberModel.create).toHaveBeenCalledWith({
        groupId,
        userId,
      });
      expect(result).toBeUndefined();
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Error creating group-member:',
        expect.any(Error),
      );

      consoleErrorSpy.mockRestore();
    });

    describe('getAll', () => {
      it('should return all group members successfully', async () => {
        const groupMembers = [
          { id: 1, userId: 1, groupId: 2 },
          { id: 2, userId: 3, groupId: 4 },
        ];

        mockGroupMemberModel.findAll.mockResolvedValue(groupMembers);

        const result = await service.getAll();

        expect(mockGroupMemberModel.findAll).toHaveBeenCalled();
        expect(result).toEqual(groupMembers);
      });

      it('should handle errors when retrieving all group members', async () => {
        mockGroupMemberModel.findAll.mockRejectedValue(new Error('Error'));

        const consoleErrorSpy = jest
          .spyOn(console, 'error')
          .mockImplementation();

        const result = await service.getAll();

        expect(mockGroupMemberModel.findAll).toHaveBeenCalled();
        expect(result).toBeUndefined();
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          'Error getting group members: ',
          expect.any(Error),
        );

        consoleErrorSpy.mockRestore();
      });
    });

    describe('findOneByUser', () => {
      it('should find a group member by userId successfully', async () => {
        const userId = 1;
        const groupMember = { id: 1, userId, groupId: 2 };

        mockGroupMemberModel.findOne.mockResolvedValue(groupMember);

        const result = await service.findOneByUser(userId);

        expect(mockGroupMemberModel.findOne).toHaveBeenCalledWith({
          where: { userId },
        });
        expect(result).toEqual(groupMember);
      });

      it('should handle errors when finding a group member by userId', async () => {
        const userId = 1;

        mockGroupMemberModel.findOne.mockRejectedValue(
          new Error('Database error'),
        );

        const consoleErrorSpy = jest
          .spyOn(console, 'error')
          .mockImplementation();

        const result = await service.findOneByUser(userId);

        expect(mockGroupMemberModel.findOne).toHaveBeenCalledWith({
          where: { userId },
        });
        expect(result).toBeUndefined();
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          'Error finding group-member by user:',
          expect.any(Error),
        );

        consoleErrorSpy.mockRestore();
      });
    });

    describe('remove', () => {
      it('should remove a group member successfully', async () => {
        const id = 1;

        mockGroupMemberModel.destroy.mockResolvedValue(1);
        await service.remove(id);
        expect(mockGroupMemberModel.destroy).toHaveBeenCalledWith({
          where: { id },
        });
      });

      it('should handle errors when removing a group member', async () => {
        const id = 1;
        mockGroupMemberModel.destroy.mockRejectedValue(new Error('Error'));

        const consoleErrorSpy = jest
          .spyOn(console, 'error')
          .mockImplementation();

        await service.remove(id);

        expect(mockGroupMemberModel.destroy).toHaveBeenCalledWith({
          where: { id },
        });
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          'Error removing group-member:',
          expect.any(Error),
        );

        consoleErrorSpy.mockRestore();
      });
    });

    describe('isEmpty', () => {
      it('should return true if the group is empty', async () => {
        const groupId = 1;

        mockGroupMemberModel.findAll.mockResolvedValue([]);
        const result = await service.isEmpty(groupId);
        expect(mockGroupMemberModel.findAll).toHaveBeenCalledWith({
          where: { groupId },
        });
        expect(result).toBe(true);
      });

      it('should return false if the group is not empty', async () => {
        const groupId = 1;
        const members = [{ id: 1, userId: 1, groupId }];

        mockGroupMemberModel.findAll.mockResolvedValue(members);

        const result = await service.isEmpty(groupId);

        expect(mockGroupMemberModel.findAll).toHaveBeenCalledWith({
          where: { groupId },
        });
        expect(result).toBe(false);
      });

      it('should handle errors when checking if the group is empty', async () => {
        const groupId = 1;

        mockGroupMemberModel.findAll.mockRejectedValue(new Error('Error'));

        const consoleErrorSpy = jest
          .spyOn(console, 'error')
          .mockImplementation();

        const result = await service.isEmpty(groupId);

        expect(mockGroupMemberModel.findAll).toHaveBeenCalledWith({
          where: { groupId },
        });
        expect(result).toBeUndefined();
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          'Error getting group members: ',
          expect.any(Error),
        );

        consoleErrorSpy.mockRestore();
      });
    });
  });
});
