import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Course } from 'models/course.model';
import { User } from 'models/user.model';
import { Op } from 'sequelize';
import { UserService } from 'src/user/user.service';

@Injectable()
export class CourseService {
  constructor(
    @InjectModel(Course)
    private courseModel: typeof Course,
    private userService: UserService,
  ) {}

  async create(course: Course) {
    try {
      return await this.courseModel.create(course.dataValues);
    } catch (error) {
      console.error('Error creating course:', error);
      throw error;
    }
  }

  async findOne(course: Course, user: User): Promise<Course | null> {
    try {
      const existingUser = await this.userService.findOneByNeptunCode(
        user.neptunCode,
      );
      if (!existingUser) {
        console.error('User not found:', user);
        return null;
      }

      const existingCourse = await this.courseModel.findOne({
        where: {
          courseId: course.courseId,
          code: course.code,
          userId: existingUser.id,
        },
      });
      return existingCourse;
    } catch (error) {
      console.error('Error finding course:', error);
      return null;
    }
  }

  async update(existingCourse: Course): Promise<Course> {
    try {
      await existingCourse.save();
      return existingCourse;
    } catch (error) {
      console.error('Error updating course:', error);
      throw error;
    }
  }

  async findAllUserCourses(
    code: string,
    userId: number,
  ): Promise<Course[] | null> {
    try {
      const existingUser = await this.userService.findById(userId);
      if (!existingUser) {
        console.error('User not found with id:', userId);
        return null;
      }

      const courses = await this.courseModel.findAll({
        where: {
          code,
          userId,
        },
      });
      return courses;
    } catch (error) {
      console.error('Error finding all courses:', error);
      return null;
    }
  }

  async findCodeByName(name: string) {
    try {
      const courseCode = await this.courseModel.findOne({
        where: {
          name: {
            [Op.like]: `%${name}%`,
          },
        },
      });
      if (!courseCode) {
        console.error('Course code not found for name:', name);
        return null;
      }
      return courseCode?.code;
    } catch (error) {
      console.error('Error finding course code:', error);
      return null;
    }
  }

  async findOneUserCourse(
    code: string,
    userId: number,
  ): Promise<Course | null> {
    try {
      const course = await this.courseModel.findOne({
        where: { code, userId },
      });
      return course;
    } catch (error) {
      console.error('Error finding course by ID:', error);
      return null;
    }
  }
}
