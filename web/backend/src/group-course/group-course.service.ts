import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Course } from 'models/course.model';
import { GroupCourse } from 'models/groupCourse.model';
import { CreationAttributes } from 'sequelize';

export class CourseString {
  id: string;
  name: string;
  code: string;
  courseId: string;
  time: { day: string; start: Date; end: Date };
  location: string;
  type: string;
  limit: number;
  position: number;
  teacher: string;
  note: string;
  isAdded: boolean;
}

@Injectable()
export class GroupCourseService {
  constructor(
    @InjectModel(GroupCourse)
    private readonly groupCourseModel: typeof GroupCourse,
  ) {}

  async create(groupId: number, userId: number, course: Course) {
    try {
      const groupCourse = await this.groupCourseModel.create({
        groupId,
        courseString: JSON.stringify(course),
        addedBy: userId,
      } as CreationAttributes<GroupCourse>);

      return groupCourse;
    } catch (error) {
      console.error('Error creating group-course:', error);
      throw error;
    }
  }

  async delete(groupId: number, course: Course) {
    try {
      const groupCourses = await this.getGroupCourses(groupId);

      if (!groupCourses || groupCourses.length === 0) {
        console.error('No group courses found');
        throw new Error('No group courses found');
      }
      for (const groupCourse of groupCourses) {
        const courseString = JSON.parse(
          groupCourse.courseString,
        ) as CourseString;
        if (courseString.id.startsWith(`${course.code}-${course.courseId}`)) {
          return await groupCourse.destroy();
        }
      }

      console.error('Course not found in group courses');
      throw new Error('Course not found in group courses');
    } catch (error) {
      console.error('Error deleting group-course:', error);
      throw error;
    }
  }

  async getGroupCourses(groupId: number) {
    try {
      const groupCourses = await this.groupCourseModel.findAll({
        where: { groupId },
      });

      return groupCourses;
    } catch (error) {
      console.error('Error fetching group courses:', error);
      throw error;
    }
  }
}
