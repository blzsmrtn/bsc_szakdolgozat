import { Injectable } from '@nestjs/common';
import { UserService } from '../user/user.service';
import { JwtService } from '@nestjs/jwt';
import { User } from 'models/user.model';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
  ) {}

  isPasswordCorrect(password: string, hashedPassword: string) {
    return bcrypt.compareSync(password, hashedPassword);
  }

  async login(password: string, email: string) {
    let user: User | null = null;
    user = await this.userService.findOneByEmail(email);
    if (!user || !this.isPasswordCorrect(password, user.password)) {
      return null;
    }

    const payload = {
      id: user.id,
      neptunCode: user.neptunCode,
      role: user.role,
    };

    return {
      access_token: await this.jwtService.signAsync(payload),
    };
  }

  async register(
    fullname: string,
    email: string,
    password: string,
    neptunCode: string,
  ) {
    const hashedPassword = await bcrypt.hash(password, 10);
    const data = await this.userService.create(
      fullname,
      email,
      hashedPassword,
      neptunCode,
    );
    return data;
  }

  async validateUser(token: string): Promise<User | null> {
    try {
      const decoded: { id: string; neptunCode: string; role: string } =
        this.jwtService.verify(token);
      if (!decoded) {
        return null;
      }

      const user = await this.userService.findById(parseInt(decoded.id));
      if (!user) {
        return null;
      }
      return user;
    } catch (error) {
      console.error('Token validation error:', error);
      return null;
    }
  }

  async changePassword(user: User, oldPassword: string, newPassword: string) {
    if (!this.isPasswordCorrect(oldPassword, user.password)) {
      return console.error('Invalid credentials');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    return await this.userService.updatePassword(user.id, hashedPassword);
  }

  async getUsers() {
    return await this.userService.getAll();
  }

  async getUserById(id: number) {
    return await this.userService.findById(id);
  }

  async deleteUser(id: number) {
    const user = await this.userService.findById(id);
    if (!user) {
      return console.error('User not found');
    }
    await this.userService.delete(id);
    return user;
  }

  async updateUser(id: number, userData: Partial<User>) {
    try {
      const data = await this.userService.update(id, userData);
      return data;
    } catch (error) {
      console.error('Error updating user:', error);
    }
  }
}
