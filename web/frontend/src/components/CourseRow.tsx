import { AuthContext } from "@/pages/_app";
import { Course } from "@/utils/types";
import { useContext } from "react";

export default function CourseRow({
  course,
  isInGroup,
  onCourseToggle,
}: {
  course: Course;
  isInGroup: boolean;
  onCourseToggle: (course: Course) => void;
  myTable?: boolean;
}) {
  const { myTable } = arguments[0];
  const { isAuthenticated } = useContext(AuthContext);

  const formatTeacherUrl = (name: string) => {
    name.replace("Dr. ", "").replace(" Dr.", "");
    return "https://www.markmyprofessor.com/kereses?q=" + encodeURI(name);
  };

  return (
    <tr key={course.id} className="hover:bg-base-300">
      <th>
        <button
          className={`btn btn-sm ${course.isAdded || myTable ? "btn-error" : "btn-success"}`}
          onClick={() => onCourseToggle(course)}
        >
          {course.isAdded || myTable ? (
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="2" />
              <path d="M5 8H11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          ) : (
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="2" />
              <path
                d="M8 5V11M5 8H11"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          )}
          {course.isAdded || myTable ? "Eltávolítás" : "Hozzáadás"}
        </button>
      </th>
      <td>{course.code}</td>
      <td>{course.name}</td>
      <td>{course.courseId}</td>
      <td>{course.type}</td>
      {isAuthenticated && !isInGroup && (
        <td>
          {course.limit} / {course.position > 0 ? course.position : "-"}
        </td>
      )}
      <td>{course.teacher}</td>
      <td>
        <a
          className="badge badge-info rounded-full hover:bg-info/80"
          href={formatTeacherUrl(course.teacher)}
          target="_blank"
        >
          MMP
        </a>
      </td>
      <td>
        {course.teacher} {course.note ? ` / ${course.note}` : ""}
      </td>
      <td>{course.location}</td>
      <td>{course.time.day}</td>
      <td>
        {course.time.start}-{course.time.end}
      </td>
    </tr>
  );
}
