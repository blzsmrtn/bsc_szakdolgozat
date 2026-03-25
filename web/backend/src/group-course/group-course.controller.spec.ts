/* eslint-disable @typescript-eslint/no-unused-vars */
import { Test, TestingModule } from '@nestjs/testing';
import { GroupCourseController } from './group-course.controller';
import { GroupCourseService } from './group-course.service';
import { AuthService } from 'src/auth/auth.service';
import { GroupService } from 'src/group/group.service';

describe('GroupCourseController', () => {
  let controller: GroupCourseController;
  let groupCourseService: GroupCourseService;
  let authService: AuthService;
  let groupService: GroupService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [GroupCourseController],
      providers: [
        {
          provide: GroupCourseService,
          useValue: {},
        },
        {
          provide: AuthService,
          useValue: {},
        },
        {
          provide: GroupService,
          useValue: {},
        },
      ],
    }).compile();

    controller = module.get<GroupCourseController>(GroupCourseController);
    groupCourseService = module.get<GroupCourseService>(GroupCourseService);
    authService = module.get<AuthService>(AuthService);
    groupService = module.get<GroupService>(GroupService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
