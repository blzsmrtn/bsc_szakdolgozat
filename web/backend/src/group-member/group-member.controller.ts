import { Controller, Get } from '@nestjs/common';
import { GroupMemberService } from './group-member.service';

@Controller('group-member')
export class GroupMemberController {
  constructor(private readonly groupMemberService: GroupMemberService) {}

  @Get()
  async getAllGroupMembers() {
    try {
      const groupMembers = await this.groupMemberService.getAll();
      return groupMembers;
    } catch (error) {
      console.error('Error getting all group members:', error);
      throw error;
    }
  }
}
