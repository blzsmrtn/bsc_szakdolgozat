import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { User } from 'models/user.model';
import { CreationAttributes } from 'sequelize';

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User)
    private userModel: typeof User,
  ) {}

  async getAll(): Promise<User[]> {
    return await this.userModel.findAll();
  }

  async findById(id: number) {
    const user = await this.userModel.findByPk(id);
    if (!user) {
      console.error(`User with ID ${id} not found`);
      return null;
    }
    return user;
  }

  async findOneByEmail(email: string): Promise<User | null> {
    return await this.userModel.findOne({ where: { email } });
  }

  async findOneByNeptunCode(neptunCode: string): Promise<User | null> {
    return await this.userModel.findOne({ where: { neptunCode } });
  }

  async create(
    fullname: string,
    email: string,
    password: string,
    neptunCode: string,
  ) {
    const errors: string[] = [];
    let existingUser = await this.findOneByEmail(email);
    if (existingUser) {
      console.error('Email already in use');
      errors.push('email');
    }

    existingUser = await this.findOneByNeptunCode(neptunCode);
    if (existingUser) {
      console.error('Neptun code already in use');
      errors.push('neptun');
    }

    if (errors.length > 0) {
      return errors;
    }

    return await this.userModel.create({
      fullname,
      email,
      password,
      neptunCode,
    } as CreationAttributes<User>);
  }

  async update(id: number, updateData: Partial<User>) {
    const errors: string[] = [];
    const user = await this.findById(id);
    if (!user) {
      console.error('User not found');
      return null;
    }
    let existingUser: User | null = null;
    if (updateData.email) {
      existingUser = await this.findOneByEmail(updateData.email);
      if (existingUser && existingUser.id !== id) {
        console.error('Email already in use');
        errors.push('email');
      }
    }
    if (updateData.neptunCode) {
      existingUser = await this.findOneByNeptunCode(updateData.neptunCode);
      if (existingUser && existingUser.id !== id) {
        console.error('Neptun code already in use');
        errors.push('neptun');
      }
    }
    if (errors.length > 0) {
      return errors;
    }
    await user.update(updateData);
    await user.reload();
    return user;
  }

  async delete(id: number): Promise<void> {
    const user = await this.findById(id);
    if (!user) {
      console.error('User not found');
      return;
    }
    await user.destroy();
  }

  async updatePassword(id: number, newPassword: string): Promise<User | null> {
    try {
      const user = await this.findById(id);
      if (!user) {
        console.error('User not found');
        return null;
      }
      user.password = newPassword;
      await user.save();
      return user;
    } catch (error) {
      console.error('Error changing password: ', error);
      return null;
    }
  }
}
