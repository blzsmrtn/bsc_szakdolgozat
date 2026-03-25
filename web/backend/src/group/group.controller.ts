import { Controller, Post, Res, Req, Body, Get } from '@nestjs/common';
import { GroupService } from './group.service';
import { Response, Request } from 'express';
import { User } from 'models/user.model';
import { AuthService } from 'src/auth/auth.service';
import { Group } from 'models/group.model';
import { GroupCourseService } from 'src/group-course/group-course.service';

@Controller('group')
export class GroupController {
  constructor(
    private readonly groupService: GroupService,
    private readonly authService: AuthService,
    private readonly groupCourseService: GroupCourseService,
  ) {}

  @Post('create')
  async joinGroup(@Res() res: Response, @Req() req: Request) {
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
      let group: Group | null;
      group = await this.groupService.getUserGroup(user.id);

      if (group) {
        return res.status(200).json(group.code);
      }
      group = await this.groupService.create(user.id);
      if (!group) {
        console.error('Error creating group');
        return res.status(500).send('Error creating group');
      }

      res.status(201).json(group.code);
    } catch (error) {
      console.error('Error creating group: ', error);
      res.status(500).send('Internal server error');
    }
  }

  @Post('join')
  async getGroup(
    @Res() res: Response,
    @Req() req: Request,
    @Body() { groupCode }: { groupCode: string },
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
        return res.status(401).json({ error: 'Invalid token' });
      }
      if (!user) {
        console.error('User not found');
        return res.status(404).json({ error: 'User not found' });
      }
      const userGroup = await this.groupService.getUserGroup(user.id);

      if (userGroup) {
        return res.status(200).json(userGroup);
      }

      const group = await this.groupService.getGroupByCode(groupCode);
      if (!group) {
        return res.status(404).json({ error: 'Group not found' });
      }

      const groupMember = await this.groupService.join(user.id, group.id);
      if (!groupMember) {
        return res.status(500).json({ error: 'Error joining group' });
      }

      return res.status(201).json(group.code);
    } catch (error) {
      console.error('Error creating group: ', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  @Post('leave')
  async leaveGroup(@Res() res: Response, @Req() req: Request) {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res
          .status(401)
          .json({ error: 'Authorization token is required' });
      }

      const token = authHeader.split(' ')[1];
      let user: User | null;
      try {
        user = await this.authService.validateUser(token);
      } catch (error) {
        console.error('Error extracting user from token:', error);
        return res.status(401).json('Invalid token');
      }
      if (!user) {
        console.error('User not found');
        return res.status(404).send('User not found');
      }
      const group = await this.groupService.getUserGroup(user.id);

      if (group) {
        await this.groupService.leave(user.id);
        return res.status(204).end();
      } else {
        return res.status(202).json({ error: 'User is not in a group' });
      }
    } catch (error) {
      console.error('Error creating group: ', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  @Post('courses')
  async getGroupCourses(@Res() res: Response, @Req() req: Request) {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res
          .status(401)
          .json({ error: 'Authorization token is required' });
      }

      const token = authHeader.split(' ')[1];
      let user: User | null;
      try {
        user = await this.authService.validateUser(token);
      } catch (error) {
        console.error('Error extracting user from token:', error);
        return res.status(401).json({ error: 'Invalid token' });
      }
      if (!user) {
        console.error('User not found');
        return res.status(404).send('User not found');
      }

      const group = await this.groupService.getUserGroup(user.id);
      if (!group) {
        return res.status(404).json({ error: 'Group not found' });
      }
      const groupCourses = await this.groupCourseService.getGroupCourses(
        group.id,
      );
      if (!groupCourses) {
        return res.status(404).json({ error: 'Group courses not found' });
      }
      return res.status(200).json({ groupCourses, groupCode: group.code });
    } catch (error) {
      console.error('Error creating group: ', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  @Get()
  async getGroups(@Res() res: Response) {
    try {
      const groups = await this.groupService.getAll();
      res.send(groups);
    } catch (error) {
      console.error('Error getting groups: ', error);
    }
  }
}
