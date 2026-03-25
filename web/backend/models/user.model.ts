import { Table, Column, Model, DataType } from 'sequelize-typescript';

@Table({ tableName: 'users' })
export class User extends Model<User> {
  @Column({ type: DataType.INTEGER, primaryKey: true, autoIncrement: true })
  declare id: number;

  @Column({ type: DataType.STRING, allowNull: false })
  declare fullname: string;

  @Column({ type: DataType.STRING, allowNull: false, unique: true })
  declare email: string;

  @Column({ type: DataType.STRING, allowNull: false })
  declare password: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    unique: true,
    set(value: string) {
      this.setDataValue('neptunCode', value.toUpperCase());
    },
  })
  declare neptunCode: string;

  @Column({ type: DataType.STRING, allowNull: false, defaultValue: 'user' })
  declare role: string;
}
