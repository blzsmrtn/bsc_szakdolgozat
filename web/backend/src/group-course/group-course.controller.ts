import { Body, Controller, Post, Req, Res } from '@nestjs/common';
import { GroupCourseService } from './group-course.service';
import { AuthService } from 'src/auth/auth.service';
import { Response, Request } from 'express';
import { User } from 'models/user.model';
import { GroupService } from 'src/group/group.service';
import { Course } from 'models/course.model';

@Controller('group-course')
export class GroupCourseController {
  constructor(
    private readonly groupCourseService: GroupCourseService,
    private readonly authService: AuthService,
    private readonly groupService: GroupService,
  ) {}

  @Post('create')
  async createGroupCourse(
    @Res() res: Response,
    @Req() req: Request,
    @Body() { course }: { course: Course },
  ) {
    try {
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
        console.error('User not found');
        return res.status(404).send('User not found');
      }

      const group = await this.groupService.getUserGroup(user.id);
      if (!group) {
        console.error('Group not found');
        return res.status(404).send('Group not found');
      }

      const groupCourse = await this.groupCourseService.create(
        group.id,
        user.id,
        course,
      );

      if (!groupCourse) {
        console.error('Error creating group-course');
        return res.status(500).send('Error creating group-course');
      }

      res.status(201).json({ groupCourse, group });
    } catch (error) {
      console.error('Error creating group-course: ', error);
      res.status(500).send('Internal server error');
    }
  }

  @Post('remove')
  async deleteGroupCourse(
    @Res() res: Response,
    @Req() req: Request,
    @Body() { course }: { course: Course },
  ) {
    try {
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
        console.error('User not found');
        return res.status(404).send('User not found');
      }

      const group = await this.groupService.getUserGroup(user.id);
      if (!group) {
        console.error('Group not found');
        return res.status(404).send('Group not found');
      }

      await this.groupCourseService.delete(group.id, course);
      res
        .status(200)
        .json({ message: 'Group course deleted successfully', group });
    } catch (error) {
      console.error('Error deleting group-course: ', error);
      res.status(500).send('Internal server error');
    }
  }
}
