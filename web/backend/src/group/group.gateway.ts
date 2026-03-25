import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Course } from 'models/course.model';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({ cors: true })
export class GroupGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private groupMembers: Record<string, Map<string, string>> = {};

  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
    for (const [groupCode, clients] of Object.entries(this.groupMembers)) {
      if (clients.has(client.id)) {
        const disconnectedUserName = clients.get(client.id) ?? client.id;
        clients.delete(client.id);
        this.server
          .to(groupCode)
          .emit(
            'groupMessage',
            `${disconnectedUserName} kilépett a csoportból`,
          );

        this.server.to(groupCode).emit('userDisconnected');

        if (clients.size === 0) {
          delete this.groupMembers[groupCode];
        }
      }
    }
  }

  @SubscribeMessage('createGroup')
  async handleCreateGroup(
    @MessageBody() groupCode: string,
    @ConnectedSocket() client: Socket,
  ) {
    if (!groupCode || typeof groupCode !== 'string') {
      client.emit('error', 'Invalid group ID');
      return;
    }
    if (!this.groupMembers[groupCode]) {
      this.groupMembers[groupCode] = new Map();
    }
    await client.join(groupCode);
    client.emit('createdGroup', groupCode);
    this.server.to(groupCode).emit('groupMessage', `User ${client.id} created`);
  }

  @SubscribeMessage('joinGroup')
  async handleJoinGroup(
    @MessageBody()
    { groupCode, name }: { groupCode: string; name: string },
    @ConnectedSocket() client: Socket,
  ) {
    if (!groupCode || !name) {
      client.emit('error', 'Invalid group ID');
      return;
    }

    await client.join(groupCode);

    if (!this.groupMembers[groupCode]) {
      this.groupMembers[groupCode] = new Map();
    }
    this.groupMembers[groupCode].set(client.id, name);

    client.emit(
      'groupMessage',
      `Sikeresen csatlakoztál a csoporthoz: ${groupCode}`,
    );
    client.broadcast
      .to(groupCode)
      .emit('groupMessage', `${name} belépett a csoportba`);
  }

  @SubscribeMessage('leaveGroup')
  async handleLeaveGroup(
    @MessageBody() groupCode: string,
    @ConnectedSocket() client: Socket,
  ) {
    await client.leave(groupCode);

    this.groupMembers[groupCode]?.delete(client.id);
    if (this.groupMembers[groupCode]?.size === 0) {
      delete this.groupMembers[groupCode];
    }

    client.emit('leftGroup', groupCode);
    this.server.to(groupCode).emit('groupMessage', `User ${client.id} left`);
  }

  @SubscribeMessage('addCourse')
  handleAddCourse(
    @MessageBody() { course, groupCode }: { course: Course; groupCode: string },
    @ConnectedSocket() client: Socket,
  ) {
    if (!course || !groupCode) {
      client.emit('error', 'Invalid course data');
      return;
    }

    this.server.to(groupCode).emit('courseAdded', course);

    if (!this.groupMembers[groupCode]) {
      this.groupMembers[groupCode] = new Map();
    }
    const senderName =
      this.groupMembers[groupCode].get(client.id) ?? 'Ismeretlen felhasználó';

    client.emit(
      'groupMessage',
      `Sikeresen hozzáadtad a kurzust: (${course.code}) #${course.courseId} ${course.name}`,
    );

    client.broadcast
      .to(groupCode)
      .emit(
        'groupMessage',
        `Hozzáadva: (${course.code}) #${course.courseId} ${course.name} ${senderName} által`,
      );
  }

  @SubscribeMessage('removeCourse')
  handleRemoveCourse(
    @MessageBody() { course, groupCode }: { course: Course; groupCode: string },
    @ConnectedSocket() client: Socket,
  ) {
    if (!course || !groupCode) {
      client.emit('error', 'Invalid data');
      return;
    }

    this.server.to(groupCode).emit('courseRemoved', course);

    const senderName =
      this.groupMembers[groupCode].get(client.id) ?? 'Ismeretlen felhasználó';

    client.emit(
      'groupMessage',
      `Sikeresen eltávolítottad a kurzust: (${course.code}) #${course.courseId} ${course.name}`,
    );

    client.broadcast
      .to(groupCode)
      .emit(
        'groupMessage',
        `Eltávolítva: (${course.code}) #${course.courseId} ${course.name} ${senderName} által`,
      );
  }
}
