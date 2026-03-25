import { parse } from "node-html-parser";
import { CalendarEvent, Course } from "./types";

export function addPositionToCourses(courses: Course[], positions: Course[] | null) {
  if (!positions) return courses;

  const updatedCourses = courses.map((course) => {
    const positionCourse = positions.find(
      (pos) => pos.courseId === course.courseId && pos.code === course.code
    );

    if (positionCourse) {
      course.position = positionCourse.position;
    } else {
      course.position = -1;
    }
    return course;
  });

  return updatedCourses;
}

export function convertToCalendar(courses: Course[]) {
  const calendarEvents: CalendarEvent[] = [];
  const today = new Date();
  courses.forEach((course) => {
    const dayIndex = ["Hétfő", "Kedd", "Szerda", "Csütörtök", "Péntek"].indexOf(course.time.day);
    const diff = dayIndex - ((today.getDay() + 6) % 7);
    const targetDate = new Date();
    targetDate.setDate(today.getDate() + diff);

    const limitPerPosition = `Limit/Pozíció: ${course.limit}/${course.position}\n`;
    const startTime = course.time.start.split(":");
    const endTime = course.time.end.split(":");
    const event: CalendarEvent = {
      id: course.id.toString(),
      title: `${course.time.start}-${course.time.end}\n#${course.courseId} ${course.name} (${course.type})\n${course.position > 0 ? limitPerPosition : ""}${course.location}\n${course.teacher}\n${course.note}`,
      start: new Date(
        targetDate.getFullYear(),
        targetDate.getMonth(),
        targetDate.getDate(),
        parseInt(startTime[0]),
        parseInt(startTime[1]),
        0
      ),
      end: new Date(
        targetDate.getFullYear(),
        targetDate.getMonth(),
        targetDate.getDate(),
        parseInt(endTime[0]),
        parseInt(endTime[1]),
        0
      ),
      course: course,
    };
    calendarEvents.push(event);
  });

  return calendarEvents;
}

export function parseToCourses(html?: string) {
  if (!html) {
    console.error("HTML is undefined or null");
    return null;
  }
  const courses: Course[] = [];
  const doc = parse(html);
  const table = doc.querySelector("table") as HTMLTableElement | null;
  if (!table) {
    console.error("Table not found in HTML");
    return null;
  }

  const rows = table.querySelectorAll("tr");
  if (!rows || rows.length === 0) {
    console.error("No rows found in the table");
    return null;
  }

  rows.forEach((row) => {
    const cells = row.querySelectorAll("td");
    if (cells.length === 0) {
      return;
    }

    if (cells.length > 0) {
      const time = cells[0].innerText.split(" ") || [];
      if (time?.length < 4) {
        console.error("Invalid time format:", time);
        return;
      }
      let day = time[0];
      if (day === "Hétfo") day = "Hétfő";

      const dayIndex = ["Hétfő", "Kedd", "Szerda", "Csütörtök", "Péntek"].indexOf(day);
      const interval = time[1].split("-");
      if (interval.length < 2) {
        console.error("Invalid interval format:", interval);
        return;
      }

      const now = new Date();
      const from = interval[0].split(":");
      const to = interval[1].split(":");
      const date = new Date();
      date.setDate(now.getDate() + dayIndex - ((now.getDay() + 6) % 7));

      const splittedCodes = cells[1].innerText.split("-") || [];
      if (splittedCodes.length < 2) {
        console.error("Invalid codes format:", splittedCodes);
        return;
      }
      const subjectCode =
        splittedCodes
          .slice(0, splittedCodes.length - 1)
          .join("-")
          .trim() || "";
      const courseId = splittedCodes[splittedCodes.length - 1].split(" ")[0].trim() || "";
      const courseType = cells[1].innerText.split(" ")[1].trim() || "";
      const courseName = cells[2].innerText.trim() || "";
      const location = cells[3].innerText.trim() || "";
      const limit = cells[4].innerText.trim() || "0";
      const [teacher, note] = cells[5].innerText.split("/") || ["", ""];
      const teacherName = teacher?.trim() || "";
      const noteText = note?.trim() || "";

      let i = 0;
      if (courses.some((course) => course.id === `${subjectCode}-${courseId}-${i}`)) {
        while (courses.some((course) => course.id === `${subjectCode}-${courseId}-${i}`)) {
          i++;
        }
      }

      const course: Course = {
        id: `${subjectCode}-${courseId}-${i}`,
        name: courseName,
        code: subjectCode,
        courseId: courseId,
        time: {
          day: day,
          start: `${from[0]}:${from[1]}`,
          end: `${to[0]}:${to[1]}`,
        },
        location: location,
        type: courseType.replace(/[()]/g, ""),
        limit: parseInt(limit),
        position: -1,
        teacher: teacherName,
        note: noteText,
        isAdded: false,
      };

      courses.push(course);
    }
  });
  return courses;
}
