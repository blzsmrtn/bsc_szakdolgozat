import { Test, TestingModule } from '@nestjs/testing';
import { GroupService } from './group.service';
import { GroupGateway } from './group.gateway';
import { GroupController } from './group.controller';
import { GroupMemberService } from 'src/group-member/group-member.service';
import { GroupCourseService } from 'src/group-course/group-course.service';
import { AuthService } from 'src/auth/auth.service';

describe('GroupController', () => {
  let groupService: GroupService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [GroupController],
      providers: [
        {
          provide: GroupService,
          useValue: {
            getAll: jest.fn().mockResolvedValue([]),
            getUserGroup: jest.fn().mockResolvedValue(null),
            create: jest.fn().mockResolvedValue({}),
            join: jest.fn().mockResolvedValue({}),
            leave: jest.fn().mockResolvedValue({}),
          },
        },
        {
          provide: GroupGateway,
          useValue: {
            server: {
              to: jest.fn().mockReturnThis(),
              emit: jest.fn(),
            },
          },
        },
        {
          provide: GroupMemberService,
          useValue: {
            addMember: jest.fn().mockResolvedValue({}),
            removeMember: jest.fn().mockResolvedValue({}),
          },
        },
        {
          provide: GroupCourseService,
          useValue: {
            getGroupCourses: jest.fn().mockResolvedValue([]),
          },
        },
        {
          provide: AuthService,
          useValue: {
            validateUser: jest.fn().mockResolvedValue({ id: 1 }),
          },
        },
      ],
    }).compile();

    groupService = module.get<GroupService>(GroupService);
  });

  it('should be defined', () => {
    expect(groupService).toBeDefined();
  });
});
