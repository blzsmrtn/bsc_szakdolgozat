/* eslint-disable @typescript-eslint/unbound-method */
import { Test, TestingModule } from '@nestjs/testing';
import { GroupMemberController } from './group-member.controller';
import { GroupMemberService } from './group-member.service';
import { getModelToken } from '@nestjs/sequelize';
import { GroupMember } from 'models/groupMember.model';

describe('GroupMemberController', () => {
  let controller: GroupMemberController;
  let service: GroupMemberService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [GroupMemberController],
      providers: [
        GroupMemberService,
        {
          provide: getModelToken(GroupMember),
          useValue: {
            create: jest.fn(),
            findAll: jest.fn(),
            destroy: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<GroupMemberController>(GroupMemberController);
    service = module.get<GroupMemberService>(GroupMemberService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getAllGroupMembers', () => {
    it('should return all group members', async () => {
      const mockGroupMembers = [
        { id: 1, userId: 1, groupId: 1 },
        { id: 2, userId: 2, groupId: 2 },
      ] as GroupMember[];
      jest.spyOn(service, 'getAll').mockResolvedValue(mockGroupMembers);

      const result = await controller.getAllGroupMembers();

      expect(result).toEqual(mockGroupMembers);
      expect(service.getAll).toHaveBeenCalledTimes(1);
    });

    it('should throw an error if service throws an error', async () => {
      const mockError = new Error('Service error');
      jest.spyOn(service, 'getAll').mockRejectedValue(mockError);

      await expect(controller.getAllGroupMembers()).rejects.toThrow(mockError);
      expect(service.getAll).toHaveBeenCalledTimes(1);
    });
  });
});
