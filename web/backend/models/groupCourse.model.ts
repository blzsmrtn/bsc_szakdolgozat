import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
} from 'sequelize-typescript';
import { Course } from './course.model';
import { Group } from './group.model';
import { User } from './user.model';

@Table({ tableName: 'groupCourses' })
export class GroupCourse extends Model<GroupCourse> {
  @Column({ primaryKey: true, autoIncrement: true, type: DataType.INTEGER })
  declare id: number;

  @ForeignKey(() => Group)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare groupId: number;

  @ForeignKey(() => Course)
  @Column({ type: DataType.STRING, allowNull: false })
  declare courseString: string;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare addedBy: number;
}
