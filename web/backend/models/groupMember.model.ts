import {
  Table,
  Column,
  Model,
  ForeignKey,
  DataType,
} from 'sequelize-typescript';
import { User } from './user.model';
import { Group } from './group.model';

@Table({ tableName: 'groupMembers' })
export class GroupMember extends Model<GroupMember> {
  @Column({ primaryKey: true, autoIncrement: true, type: DataType.INTEGER })
  declare id: number;
  
  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare userId: number;

  @ForeignKey(() => Group)z
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare groupId: number;
}
