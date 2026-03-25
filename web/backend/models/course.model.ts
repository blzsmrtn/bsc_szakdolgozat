import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
} from 'sequelize-typescript';
import { User } from './user.model';

@Table({ tableName: 'courses' })
export class Course extends Model<Course> {
  @Column({ type: DataType.INTEGER, primaryKey: true, autoIncrement: true })
  declare id: number;

  @Column({ type: DataType.STRING, allowNull: false })
  declare courseId: string;

  @Column({ type: DataType.STRING, allowNull: false })
  declare type: string;

  @Column({ type: DataType.STRING, allowNull: false })
  declare name: string;

  @Column({ type: DataType.STRING, allowNull: false })
  declare code: string;

  @Column({ type: DataType.STRING, allowNull: true })
  declare note: string;

  @Column({ type: DataType.NUMBER, allowNull: false })
  declare inCourse: number;

  @Column({ type: DataType.NUMBER, allowNull: false })
  declare applied: number;

  @Column({ type: DataType.NUMBER, allowNull: false })
  declare limit: number;

  @Column({ type: DataType.NUMBER, allowNull: false })
  declare position: number;

  @Column({ type: DataType.STRING, allowNull: false })
  declare teachers: string;

  @Column({ type: DataType.STRING, allowNull: false })
  declare language: string;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare userId: number;
}
