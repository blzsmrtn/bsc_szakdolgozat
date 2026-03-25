/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { Test, TestingModule } from '@nestjs/testing';
import { CourseString, GroupCourseService } from './group-course.service';
import { getModelToken } from '@nestjs/sequelize';
import { GroupCourse } from 'models/groupCourse.model';

describe('GroupCourseService', () => {
  let service: GroupCourseService;
  let groupCourseModel: {
    create: jest.Mock;
    findAll: jest.Mock;
  };

  const mockCourse: CourseString = {
    id: 'test-123',
    name: 'test course',
    code: 'test',
    courseId: '123',
    time: { day: 'Kedd', start: new Date(), end: new Date() },
    location: 'location',
    type: 'gyakorlat',
    limit: 30,
    position: 1,
    teacher: 'tanár 1',
    note: '',
    isAdded: true,
  };
  beforeEach(async () => {
    groupCourseModel = {
      create: jest.fn(),
      findAll: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GroupCourseService,
        {
          provide: getModelToken(GroupCourse),
          useValue: groupCourseModel,
        },
      ],
    }).compile();

    service = module.get<GroupCourseService>(GroupCourseService);
  });

  describe('create', () => {
    it('should create and return a group course', async () => {
      const mockCourseString = JSON.stringify(mockCourse);
      const created = {
        id: 1,
        groupId: 1,
        courseString: mockCourseString,
        addedBy: 1,
      };
      groupCourseModel.create.mockResolvedValue(created);

      const result = await service.create(1, 1, JSON.parse(mockCourseString));

      expect(groupCourseModel.create).toHaveBeenCalledWith({
        groupId: 1,
        courseString: JSON.stringify(mockCourse),
        addedBy: 1,
      });
      expect(result).toEqual(created);
    });

    it('should throw an error if creation fails', async () => {
      const mockCourseString = JSON.stringify(mockCourse);
      groupCourseModel.create.mockRejectedValue(new Error('Creation error'));

      await expect(
        service.create(1, 1, JSON.parse(mockCourseString)),
      ).rejects.toThrow('Creation error');
      expect(groupCourseModel.create).toHaveBeenCalledWith({
        groupId: 1,
        courseString: JSON.stringify(mockCourse),
        addedBy: 1,
      });
    });
  });

  describe('delete', () => {
    it('should delete a group course if it exists', async () => {
      const mockGroupCourses = [
        {
          courseString: JSON.stringify(mockCourse),
          destroy: jest.fn().mockResolvedValue(true),
        },
      ];
      groupCourseModel.findAll.mockResolvedValue(mockGroupCourses);

      const result = await service.delete(1, {
        code: 'test',
        courseId: '123',
      } as any);

      expect(groupCourseModel.findAll).toHaveBeenCalledWith({
        where: { groupId: 1 },
      });
      expect(mockGroupCourses[0].destroy).toHaveBeenCalled();
      expect(result).toBe(true);
    });

    it('should throw an error if no group courses are found', async () => {
      groupCourseModel.findAll.mockResolvedValue([]);

      await expect(
        service.delete(1, { code: 'code123', courseId: '123' } as any),
      ).rejects.toThrow('No group courses found');
      expect(groupCourseModel.findAll).toHaveBeenCalledWith({
        where: { groupId: 1 },
      });
    });

    it('should throw an error if the course is not found in group courses', async () => {
      const mockGroupCourses = [
        {
          courseString: JSON.stringify({
            ...mockCourse,
            id: 'different-id',
          }),
          destroy: jest.fn(),
        },
      ];
      groupCourseModel.findAll.mockResolvedValue(mockGroupCourses);

      await expect(
        service.delete(1, { code: 'code123', courseId: '123' } as any),
      ).rejects.toThrow('Course not found in group courses');
      expect(groupCourseModel.findAll).toHaveBeenCalledWith({
        where: { groupId: 1 },
      });
      expect(mockGroupCourses[0].destroy).not.toHaveBeenCalled();
    });

    it('should throw an error if deletion fails', async () => {
      const mockGroupCourses = [
        {
          courseString: JSON.stringify(mockCourse),
          destroy: jest
            .fn()
            .mockRejectedValue(new Error('Course not found in group courses')),
        },
      ];
      groupCourseModel.findAll.mockResolvedValue(mockGroupCourses);

      await expect(
        service.delete(1, { code: 'code123', courseId: '123' } as any),
      ).rejects.toThrow('Course not found in group courses');
      expect(groupCourseModel.findAll).toHaveBeenCalledWith({
        where: { groupId: 1 },
      });
    });
  });

  describe('getGroupCourses', () => {
    it('should return group courses for a given groupId', async () => {
      const mockGroupCourses = [
        { id: 1, groupId: 1, courseString: JSON.stringify(mockCourse) },
        { id: 2, groupId: 1, courseString: JSON.stringify(mockCourse) },
      ];
      groupCourseModel.findAll.mockResolvedValue(mockGroupCourses);

      const result = await service.getGroupCourses(1);

      expect(groupCourseModel.findAll).toHaveBeenCalledWith({
        where: { groupId: 1 },
      });
      expect(result).toEqual(mockGroupCourses);
    });

    it('should throw an error if fetching group courses fails', async () => {
      groupCourseModel.findAll.mockRejectedValue(new Error('Fetch error'));

      await expect(service.getGroupCourses(1)).rejects.toThrow('Fetch error');
      expect(groupCourseModel.findAll).toHaveBeenCalledWith({
        where: { groupId: 1 },
      });
    });
  });
});
