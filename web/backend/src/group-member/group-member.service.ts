import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { GroupMember } from 'models/groupMember.model';
import { CreationAttributes } from 'sequelize';

@Injectable()
export class GroupMemberService {
  constructor(
    @InjectModel(GroupMember)
    private readonly groupMemberModel: typeof GroupMember,
  ) {}

  async create(userId: number, groupId: number) {
    try {
      return await this.groupMemberModel.create({
        groupId,
        userId,
      } as CreationAttributes<GroupMember>);
    } catch (error) {
      console.error('Error creating group-member:', error);
    }
  }

  async getAll() {
    try {
      const groupMembers = await this.groupMemberModel.findAll();
      return groupMembers;
    } catch (error) {
      console.error('Error getting group members: ', error);
    }
  }

  async findOneByUser(userId: number) {
    try {
      const group = await this.groupMemberModel.findOne({
        where: { userId },
      });

      return group;
    } catch (error) {
      console.error('Error finding group-member by user:', error);
    }
  }

  async remove(id: number) {
    try {
      await this.groupMemberModel.destroy({
        where: { id },
      });
    } catch (error) {
      console.error('Error removing group-member:', error);
    }
  }

  async isEmpty(groupId: number) {
    try {
      const members = await this.groupMemberModel.findAll({
        where: { groupId },
      });

      if (members.length === 0) {
        return true;
      } else {
        return false;
      }
    } catch (error) {
      console.error('Error getting group members: ', error);
    }
  }
}
