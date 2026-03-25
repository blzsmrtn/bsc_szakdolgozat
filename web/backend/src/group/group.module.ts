import { Module, forwardRef } from '@nestjs/common';
import { GroupService } from './group.service';
import { GroupGateway } from './group.gateway';
import { GroupController } from './group.controller';
import { AuthModule } from 'src/auth/auth.module';
import { Group } from 'models/group.model';
import { SequelizeModule } from '@nestjs/sequelize';
import { GroupMemberModule } from 'src/group-member/group-member.module';
import { GroupCourseModule } from 'src/group-course/group-course.module';

@Module({
  imports: [
    SequelizeModule.forFeature([Group]),
    AuthModule,
    forwardRef(() => GroupMemberModule),
    GroupCourseModule,
  ],
  providers: [GroupService, GroupGateway],
  controllers: [GroupController],
  exports: [GroupService],
})
export class GroupModule {}
