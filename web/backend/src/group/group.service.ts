import { Injectable } from '@nestjs/common';
import { GroupGateway } from './group.gateway';
import { Group } from 'models/group.model';
import { InjectModel } from '@nestjs/sequelize';
import { CreationAttributes } from 'sequelize';
import { GroupMemberService } from 'src/group-member/group-member.service';

@Injectable()
export class GroupService {
  constructor(
    @InjectModel(Group)
    private readonly groupModel: typeof Group,
    private readonly groupMemberService: GroupMemberService,
    private readonly gateway: GroupGateway,
  ) {}

  async getAll() {
    return this.groupModel.findAll();
  }

  generateCode(length: number) {
    const code = Array.from({ length }, () => {
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
      return chars[Math.floor(Math.random() * chars.length)];
    }).join('');

    return code;
  }

  async create(userId: number) {
    try {
      const group = await this.groupMemberService.findOneByUser(userId);
      if (group) {
        return await this.groupModel.findOne({
          where: { id: group.id },
        });
      }

      let code: string;
      let isUnique = false;

      while (!isUnique) {
        code = this.generateCode(8);
        const existingGroup = await this.groupModel.findOne({
          where: { code },
        });

        if (!existingGroup) {
          isUnique = true;
        }
      }

      const newGroup = await this.groupModel.create({
        code: code!,
      } as CreationAttributes<Group>);

      const groupMember = await this.groupMemberService.create(
        userId,
        newGroup.id,
      );

      if (!groupMember) {
        throw new Error('Failed to create group member');
      }

      return newGroup;
    } catch (error) {
      console.error('Error creating group:', error);
      throw error;
    }
  }

  async getUserGroup(userId: number) {
    try {
      const groupMember = await this.groupMemberService.findOneByUser(userId);
      if (groupMember) {
        const group = await this.groupModel.findOne({
          where: { id: groupMember.groupId },
        });

        return group;
      }
      return null;
    } catch (error) {
      console.error('Error fetching user group:', error);
      throw error;
    }
  }

  async getGroupByCode(code: string) {
    try {
      return await this.groupModel.findOne({
        where: { code },
      });
    } catch (error) {
      console.error('Error fetching group by code:', error);
      throw error;
    }
  }

  async join(userId: number, groupId: number) {
    try {
      const groupMemberCreated = await this.groupMemberService.create(
        userId,
        groupId,
      );

      if (!groupMemberCreated) {
        throw new Error('Failed to create group member');
      }

      this.gateway.server.to(groupId.toString()).emit('userJoined', { userId });

      return groupMemberCreated;
    } catch (error) {
      console.error('Error joining group:', error);
      throw error;
    }
  }

  async leave(userId: number) {
    try {
      const groupMember = await this.groupMemberService.findOneByUser(userId);

      if (groupMember) {
        await this.groupMemberService.remove(groupMember.id);

        if (await this.isEmpty(groupMember.groupId)) {
          await this.groupModel.destroy({
            where: { id: groupMember.groupId },
          });
        }
      }
    } catch (error) {
      console.error('Error leaving group:', error);
      throw error;
    }
  }

  async isEmpty(groupId: number) {
    try {
      return await this.groupMemberService.isEmpty(groupId);
    } catch (error) {
      console.error('Error fetching group members:', error);
      throw error;
    }
  }
}
