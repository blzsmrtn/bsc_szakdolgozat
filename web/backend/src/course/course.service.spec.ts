/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Test, TestingModule } from '@nestjs/testing';
import { CourseService } from './course.service';
import { getModelToken } from '@nestjs/sequelize';
import { Course } from 'models/course.model';
import { UserService } from '../user/user.service';
import { User } from 'models/user.model';
import { Op } from 'sequelize';

describe('CourseService', () => {
  let service: CourseService;
  let courseModel: any;
  let userService: any;

  beforeEach(async () => {
    courseModel = {
      create: jest.fn(),
      findOne: jest.fn(),
      findAll: jest.fn(),
    };

    userService = {
      findOneByNeptunCode: jest.fn(),
      findById: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CourseService,
        { provide: getModelToken(Course), useValue: courseModel },
        { provide: UserService, useValue: userService },
      ],
    }).compile();

    service = module.get<CourseService>(CourseService);
  });

  describe('create', () => {
    it('should create a course', async () => {
      const course = { dataValues: { courseId: 'ABC123' } } as Course;
      courseModel.create.mockResolvedValue(course);
      const result = await service.create(course);
      expect(result).toEqual(course);
    });

    it('should throw on error', async () => {
      courseModel.create.mockRejectedValue(new Error('Error'));
      await expect(
        service.create({ dataValues: {} } as Course),
      ).rejects.toThrow('Error');
    });
  });

  describe('findOne', () => {
    it('should return null if user not found', async () => {
      userService.findOneByNeptunCode.mockResolvedValue(null);
      const result = await service.findOne(
        { courseId: 'ABC123' } as Course,
        { neptunCode: 'QWE789' } as User,
      );
      expect(result).toBeNull();
    });

    it('should return course if found', async () => {
      const user = { id: 1 };
      const course = { courseId: 'ABC123', code: 'CODE', userId: 1 };
      const foundCourse = { id: 1 };
      userService.findOneByNeptunCode.mockResolvedValue(user);
      courseModel.findOne.mockResolvedValue(foundCourse);
      const result = await service.findOne(
        course as Course,
        { neptunCode: 'QWE789' } as User,
      );
      expect(result).toBe(foundCourse);
    });

    it('should return null on error', async () => {
      userService.findOneByNeptunCode.mockRejectedValue(new Error('Fail'));
      const result = await service.findOne({} as Course, {} as User);
      expect(result).toBeNull();
    });
  });

  describe('update', () => {
    it('should save and return the updated course', async () => {
      const course = { save: jest.fn().mockResolvedValue(undefined) };
      const result = await service.update(course as unknown as Course);
      expect(result).toBe(course);
    });

    it('should throw on error', async () => {
      const course = {
        save: jest.fn().mockRejectedValue(new Error('Save error')),
      };
      await expect(service.update(course as unknown as Course)).rejects.toThrow(
        'Save error',
      );
    });
  });

  describe('findAllUserCourses', () => {
    it('should return null if user not found', async () => {
      userService.findById.mockResolvedValue(null);
      const result = await service.findAllUserCourses('code', 1);
      expect(result).toBeNull();
    });

    it('should return courses for user', async () => {
      const courses = [{ courseId: 'ABC123' }];
      userService.findById.mockResolvedValue({ id: 1 });
      courseModel.findAll.mockResolvedValue(courses);
      const result = await service.findAllUserCourses('code', 1);
      expect(result).toBe(courses);
    });

    it('should return null on error', async () => {
      courseModel.findAll.mockRejectedValue(new Error());
      userService.findById.mockResolvedValue({ id: 1 });
      const result = await service.findAllUserCourses('code', 1);
      expect(result).toBeNull();
    });
  });

  describe('findCodeByName', () => {
    it('should return course code if found', async () => {
      const course = { code: 'XYZ123' };
      courseModel.findOne.mockResolvedValue(course);
      const result = await service.findCodeByName('Test');
      expect(result).toBe('XYZ123');
      expect(courseModel.findOne).toHaveBeenCalledWith({
        where: { name: { [Op.like]: '%Test%' } },
      });
    });

    it('should return null if not found', async () => {
      courseModel.findOne.mockResolvedValue(null);
      const result = await service.findCodeByName('noname');
      expect(result).toBeNull();
    });

    it('should return null on error', async () => {
      courseModel.findOne.mockRejectedValue(new Error());
      const result = await service.findCodeByName('Error');
      expect(result).toBeNull();
    });
  });

  describe('findOneUserCourse', () => {
    it('should return course if found', async () => {
      const course = { courseId: 'ABC12323' };
      courseModel.findOne.mockResolvedValue(course);
      const result = await service.findOneUserCourse('CODE', 1);
      expect(result).toBe(course);
    });

    it('should return null if not found', async () => {
      courseModel.findOne.mockResolvedValue(null);
      const result = await service.findOneUserCourse('invalid', 0);
      expect(result).toBeNull();
    });

    it('should return null on error', async () => {
      courseModel.findOne.mockRejectedValue(new Error('Fail'));
      const result = await service.findOneUserCourse('error', 0);
      expect(result).toBeNull();
    });
  });
});
