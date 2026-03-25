import { forwardRef, Module } from '@nestjs/common';
import { GroupCourseService } from './group-course.service';
import { GroupCourseController } from './group-course.controller';
import { SequelizeModule } from '@nestjs/sequelize';
import { GroupCourse } from 'models/groupCourse.model';
import { CourseModule } from 'src/course/course.module';
import { AuthModule } from 'src/auth/auth.module';
import { GroupModule } from 'src/group/group.module';

@Module({
  imports: [
    SequelizeModule.forFeature([GroupCourse]),
    CourseModule,
    AuthModule,
    forwardRef(() => GroupModule),
  ],
  controllers: [GroupCourseController],
  providers: [GroupCourseService],
  exports: [GroupCourseService],
})
export class GroupCourseModule {}
