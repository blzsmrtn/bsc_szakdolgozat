import {
  Body,
  Controller,
  Post,
  HttpCode,
  HttpStatus,
  Req,
  Res,
  Get,
  Put,
  Param,
  Delete,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { Request, Response } from 'express';
import { User } from 'models/user.model';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body('password') password: string,
    @Body('email') email: string,
    @Res() res: Response,
  ) {
    const data = await this.authService.login(password, email);
    if (data) {
      return res.status(201).json(data);
    } else {
      return res.status(404).json({ error: 'Invalid email or password' });
    }
  }

  @Post('register')
  async register(
    @Body('fullname') fullname: string,
    @Body('email') email: string,
    @Body('password') password: string,
    @Body('neptunCode') neptunCode: string,
    @Res() res: Response,
  ) {
    const data = await this.authService.register(
      fullname,
      email,
      password,
      neptunCode,
    );
    if (data instanceof User) {
      return res.status(201).json({
        message: 'User created successfully',
        user: data,
      });
    } else {
      return res.status(409).json({
        error: data,
      });
    }
  }

  @Get('verify')
  async verifyUser(@Req() req: Request, @Res() res: Response) {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res
          .status(401)
          .json({ error: 'Authorization token is required' });
      }

      const token = authHeader.split(' ')[1];
      let user: User | null;
      try {
        user = await this.authService.validateUser(token);
      } catch (error) {
        console.error('Error extracting user from token:', error);
        return res.status(401).json({ error: 'Invalid token' });
      }
      if (!user) {
        console.error('User not found');
        return res.status(404).json({ error: 'User not found' });
      }
      return res.status(200).json({ user });
    } catch (error) {
      console.error('Error verifying user:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  @Post('change-password')
  async changePassword(
    @Req() req: Request,
    @Res() res: Response,
    @Body('oldPassword') oldPassword: string,
    @Body('newPassword') newPassword: string,
  ) {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res
          .status(401)
          .json({ error: 'Authorization token is required' });
      }

      const token = authHeader.split(' ')[1];
      let user: User | null;
      try {
        user = await this.authService.validateUser(token);
      } catch (error) {
        console.error('Error extracting user from token:', error);
        return res.status(401).json({ error: 'Invalid token' });
      }
      if (!user) {
        console.error('User not found');
        return res.status(404).send('User not found');
      }
      const result = await this.authService.changePassword(
        user,
        oldPassword,
        newPassword,
      );
      if (result) {
        return res
          .status(200)
          .json({ message: 'Password changed successfully' });
      } else {
        return res.status(400).json({ error: 'Failed to change password' });
      }
    } catch (error) {
      console.error('Error changing password:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  @Get('users')
  async getAllUsers(@Res() res: Response, @Req() req: Request) {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res
          .status(401)
          .json({ error: 'Authorization token is required' });
      }
      const token = authHeader.split(' ')[1];
      let user: User | null;
      try {
        user = await this.authService.validateUser(token);
      } catch (error) {
        console.error('Error extracting user from token:', error);
        return res.status(401).json({ error: 'Invalid token' });
      }
      if (!user) {
        console.error('User not found');
        return res.status(404).send('User not found');
      }
      if (user.role !== 'admin') {
        return res.status(403).json({ error: 'Forbidden' });
      }

      const users = await this.authService.getUsers();
      users.forEach((user) => {
        delete (user as { password?: string }).password;
      });

      res.send({ myUser: user, users });
    } catch (error) {
      console.error('Error getting users: ', error);
    }
  }

  @Put('users/:id')
  async updateUser(
    @Param('id') id: string,
    @Req() req: Request,
    @Res() res: Response,
    @Body() userData: Partial<User>,
  ) {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res
          .status(401)
          .json({ error: 'Authorization token is required' });
      }

      const token = authHeader.split(' ')[1];
      let user: User | null;
      try {
        user = await this.authService.validateUser(token);
      } catch (error) {
        console.error('Error extracting user from token:', error);
        return res.status(401).json({ error: 'Invalid token' });
      }
      if (!user) {
        console.error('User not found');
        return res.status(404).send('User not found');
      }
      if (user.role !== 'admin' && user.id !== parseInt(id)) {
        return res.status(403).json({ error: 'Forbidden' });
      }
      if (!userData) {
        return res.status(409).json({ error: 'Invalid user data' });
      }
      if (Object.keys(userData).length === 0) {
        return res.status(400).json({ error: 'Invalid update data' });
      }
      const data = await this.authService.updateUser(parseInt(id), userData);

      if (data instanceof User) {
        return res
          .status(200)
          .json({ message: 'User updated successfully', user: data });
      } else {
        return res.status(409).json({ error: data });
      }
    } catch (error) {
      console.error('Error updating user: ', error);
    }
  }

  @Delete('users/:id')
  async deleteUser(
    @Param('id') id: string,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res
          .status(401)
          .json({ error: 'Authorization token is required' });
      }

      const token = authHeader.split(' ')[1];
      let user: User | null;
      try {
        user = await this.authService.validateUser(token);
      } catch (error) {
        console.error('Error extracting user from token:', error);
        return res.status(401).json({ error: 'Invalid token' });
      }
      if (!user) {
        console.error('User not found');
        return res.status(404).send('User not found');
      }
      if (user.role !== 'admin' && user.id !== parseInt(id)) {
        return res.status(403).json({ error: 'Forbidden' });
      }
      const deletedUser = await this.authService.deleteUser(parseInt(id));
      if (deletedUser) {
        return res
          .status(200)
          .json({ message: 'User deleted successfully', user: deletedUser });
      } else {
        return res.status(400).json({ error: 'Failed to delete user' });
      }
    } catch (error) {
      console.error('Error deleting user: ', error);
    }
  }
}
