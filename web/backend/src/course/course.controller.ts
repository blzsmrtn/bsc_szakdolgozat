import { Body, Controller, Post, Res, Req } from '@nestjs/common';
import { Response, Request } from 'express';
import { CourseService } from './course.service';
import { AuthService } from 'src/auth/auth.service';
import { UserService } from 'src/user/user.service';
import { Course } from 'models/course.model';
import { User } from 'models/user.model';

@Controller('course')
export class CourseController {
  constructor(
    private readonly courseService: CourseService,
    private readonly userService: UserService,
    private readonly authService: AuthService,
  ) {}

  @Post('store')
  async storeCoursesData(
    @Body() { user, data }: { user: User; data: Course[] },
    @Res() res: Response,
  ) {
    if (!user || !data) {
      return res.status(400).send('User and data are required');
    }

    const existingUser = await this.userService.findOneByNeptunCode(
      user.neptunCode,
    );

    if (!existingUser) {
      console.error('User not found:', user);
      return res.status(404).send('User not found');
    }

    for (const course of data) {
      try {
        const existingCourse = await this.courseService.findOne(course, user);
        if (existingCourse) {
          existingCourse.type = course.type;
          existingCourse.name = course.name;
          existingCourse.code = course.code;
          existingCourse.note = course.note;
          existingCourse.inCourse = course.inCourse;
          existingCourse.applied = course.applied;
          existingCourse.limit = course.limit;
          existingCourse.position = course.position;
          existingCourse.teachers = course.teachers;
          existingCourse.language = course.language;
          await this.courseService.update(existingCourse);
        } else {
          const newCourse = new Course();
          newCourse.courseId = course.courseId;
          newCourse.type = course.type;
          newCourse.name = course.name;
          newCourse.code = course.code;
          newCourse.note = course.note;
          newCourse.inCourse = course.inCourse;
          newCourse.applied = course.applied;
          newCourse.limit = course.limit;
          newCourse.position = course.position;
          newCourse.teachers = course.teachers;
          newCourse.language = course.language;
          newCourse.userId = existingUser.dataValues.id;
          await this.courseService.create(newCourse);
        }
      } catch (error) {
        console.error('Error creating course:', error);
        return res.status(500).send('Error creating course');
      }
    }
    return res.status(201).send('Courses data stored successfully');
  }

  @Post()
  async getCoursesData(
    @Body() { course }: { course: Course },
    @Res() res: Response,
  ) {
    if (!course) {
      return res.status(400).send('Course is required');
    }

    const user = await this.userService.findById(course.userId);

    if (!user) {
      console.error('User not found:', user);
      return res.status(404).send('User not found');
    }

    try {
      const existingCourse = await this.courseService.findOne(course, user);
      if (!existingCourse) {
        console.error('Course not found:', course);
        return res.status(404).send('Course not found');
      }
      const courses = await this.courseService.findAllUserCourses(
        course.code,
        user.id,
      );
      if (!courses) {
        console.error('No courses found for user:', user);
        return res.status(404).send('No courses found');
      }
      return res.status(200).json(courses);
    } catch (error) {
      console.error('Error fetching courses:', error);
      return res.status(500).send('Error fetching courses');
    }
  }

  @Post('code')
  async getCourseCodeByName(
    @Body() { searchText }: { searchText: string },
    @Res() res: Response,
  ) {
    if (!searchText) {
      return res.status(400).send('Search text is required');
    }

    try {
      const courseCode = await this.courseService.findCodeByName(searchText);
      if (!courseCode) {
        console.error('Course code not found for name:', searchText);
        return res.status(202).json('');
      }
      return res.status(200).json(courseCode);
    } catch (error) {
      console.error('Error fetching course code:', error);
      return res.status(500).send('Error fetching course code');
    }
  }

  @Post('positions')
  async getCoursePositions(
    @Body() { code }: { code: string },
    @Res() res: Response,
    @Req() req: Request,
  ) {
    if (!code) {
      return res.status(400).send('Course code is required');
    }

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).send('Authorization token is required');
    }

    const token = authHeader.split(' ')[1];
    let user: User | null;
    try {
      user = await this.authService.validateUser(token);
    } catch (error) {
      console.error('Error extracting user from token:', error);
      return res.status(401).send('Invalid token');
    }

    if (!user) {
      console.error('User not found in token:', user);
      return res.status(401).send('User not found');
    }

    try {
      const positions = await this.courseService.findAllUserCourses(
        code,
        user.id,
      );

      if (!positions) {
        console.error('No positions found for user:', user.dataValues);
        return res.status(404).send('No positions found');
      }
      return res.status(200).json(positions);
    } catch (error) {
      console.error('Error fetching course positions:', error);
      return res.status(500).send('Error fetching course positions');
    }
  }
}
