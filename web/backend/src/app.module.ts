import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { SequelizeModule } from '@nestjs/sequelize';
import { User } from '../models/user.model';
import { Course } from '../models/course.model';
import { CourseModule } from './course/course.module';
import { GroupMemberModule } from './group-member/group-member.module';
import { GroupCourseModule } from './group-course/group-course.module';
import { GroupController } from './group/group.controller';
import { GroupModule } from './group/group.module';
import { Group } from 'models/group.model';
import { GroupCourse } from 'models/groupCourse.model';
import { GroupMember } from 'models/groupMember.model';

@Module({
  imports: [
    SequelizeModule.forRoot({
      dialect: 'sqlite',
      storage: 'database/database.sqlite',
      models: [User, Course, Group, GroupCourse, GroupMember],
    }),
    AuthModule,
    CourseModule,
    GroupMemberModule,
    GroupCourseModule,
    GroupModule,
  ],
  controllers: [AppController, GroupController],
  providers: [AppService],
})
export class AppModule {}
