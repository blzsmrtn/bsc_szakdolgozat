export type CalendarEvent = {
  id: string;
  title: string;
  start: Date;
  end: Date;
  course: Course;
};

export type Time = {
  day: string;
  start: string;
  end: string;
};

export type Course = {
  id: string;
  courseId: string;
  name: string;
  code: string;
  time: Time;
  location: string;
  type: string;
  limit: number;
  position: number;
  teacher: string;
  note: string;
  isAdded: boolean;
};

export type User = {
  id: number;
  fullname: string;
  password: string;
  email: string;
  neptunCode: string;
  role: string;
};

export type Group = {
  id: number;
  code: string;
}

export type GroupMember = {
  id: number;
  userId: number;
  groupId: number;
};

export type Role = "guest" | "user" | "admin";