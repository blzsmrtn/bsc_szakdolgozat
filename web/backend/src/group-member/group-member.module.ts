import { Module, forwardRef } from '@nestjs/common';
import { GroupMemberService } from './group-member.service';
import { GroupMemberController } from './group-member.controller';
import { GroupMember } from 'models/groupMember.model';
import { SequelizeModule } from '@nestjs/sequelize';
import { CourseModule } from 'src/course/course.module';
import { GroupModule } from 'src/group/group.module';

@Module({
  imports: [
    SequelizeModule.forFeature([GroupMember]),
    CourseModule,
    forwardRef(() => GroupModule),
  ],
  controllers: [GroupMemberController],
  providers: [GroupMemberService],
  exports: [GroupMemberService],
})
export class GroupMemberModule {}
