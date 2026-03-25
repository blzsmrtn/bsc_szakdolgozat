import { useEffect, useState, useContext } from "react";
import { AuthContext } from "@/pages/_app";
import { Course } from "@/utils/types";
import CourseRow from "./CourseRow";

export default function CoursesTable({
  courses,
  onCourseToggle,
  isMobile,
}: {
  courses: Course[];
  onCourseToggle: (course: Course) => Promise<void>;
  myTable?: boolean;
  isInGroup?: boolean;
  clearCourses?: () => void;
  isMobile: boolean;
  onSaveCalendar?: () => void;
  isSaving?: boolean;
}) {
  const { isAuthenticated } = useContext(AuthContext);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(isMobile ? 5 : 10);
  const { isInGroup, myTable, clearCourses, onSaveCalendar, isSaving } = arguments[0];

  useEffect(() => {
    if (courses.length > 0 && currentPage > Math.ceil(courses.length / rowsPerPage)) {
      setCurrentPage(totalPages);
    }
    setCurrentPage(1);
  }, [courses]);

  const totalPages = Math.ceil(courses.length / rowsPerPage);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const endIndex = Math.min(startIndex + rowsPerPage, courses.length);
  const currentRows = courses.slice(startIndex, endIndex);

  const handlePrevious = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handleRowsPerPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value === "all" ? courses.length : Number(e.target.value);
    setRowsPerPage(value);
    setCurrentPage(1);
  };

  if (!courses || courses.length === 0) {
    return <></>;
  }

  return (
    <>
      <div className="rounded-box border border-base-content/5 bg-base-200">
        <div className="flex justify-between items-center border-b border-base-content/5 p-4">
          {myTable ? (
            <div className="flex gap-2">
              <button
                className="btn btn-primary btn-sm w-32"
                disabled={isSaving}
                onClick={() => {
                  onSaveCalendar && onSaveCalendar();
                }}
              >
                {isSaving ? <span className="loading loading-sm"></span> : "Mentés képként"}
              </button>
              {!isInGroup && (
                <button
                  className="btn btn-neutral btn-sm"
                  onClick={clearCourses}
                  disabled={isSaving}
                >
                  Törlés
                </button>
              )}
            </div>
          ) : (
            <div
              className="badge badge-soft badge-info tooltip tooltip-right"
              data-tip="A pozíciók lekérhetőek a Neptunból!"
            >
              <svg className="size-[1em]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                <g fill="currentColor" strokeLinejoin="miter" strokeLinecap="butt">
                  <circle
                    cx="12"
                    cy="12"
                    r="10"
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="square"
                    strokeMiterlimit="10"
                    strokeWidth="2"
                  ></circle>
                  <path
                    d="m12,17v-5.5c0-.276-.224-.5-.5-.5h-1.5"
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="square"
                  ></path>
                  <circle cx="12" cy="7.25" r="1.25" fill="currentColor" strokeWidth="2"></circle>
                </g>
              </svg>
            </div>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th></th>
                <th className="w-[15%]">Tárgykód</th>
                <th className="w-[20%]">Tárgynév</th>
                <th className="w-[5%]">Kurzus</th>
                <th className="w-[5%]">Típus</th>
                {isAuthenticated && !isInGroup && <th>Limit / Pozíció</th>}
                <th className="w-[15%]">Oktató neve</th>
                <th className="w-[10%]">Vélemény</th>
                <th>Oktató / Megjegyzés</th>
                <th className="w-[20%]">Helyszín</th>
                <th className="w-[5%]">Nap</th>
                <th className="w-[10%]">Időpont</th>
              </tr>
            </thead>
            <tbody>
              {currentRows.map((course) => (
                <CourseRow
                  course={course}
                  isInGroup={isInGroup}
                  onCourseToggle={onCourseToggle}
                  key={course.id}
                />
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-between items-center border-t border-base-content mt-2">
          <div className="flex items-center pe-2">
            <span className="ms-4">
              {startIndex + 1}-{endIndex} of {courses.length}
            </span>
          </div>
          <div className="flex items-center gap-2 md:gap-3">
            <span className={isMobile ? "text-xs" : "text-sm"}>Sorok száma:</span>
            <select
              value={rowsPerPage === courses.length ? "all" : rowsPerPage}
              onChange={handleRowsPerPageChange}
              className="select select-bordered select-sm w-20"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value="all">Összes</option>
            </select>
            <div
              className={`join grid grid-cols-2 md:w-36 sm:w-28 me-2 mt-2 ${isMobile ? "w-24" : ""}`}
            >
              <button
                onClick={handlePrevious}
                disabled={currentPage === 1}
                className={`join-item btn btn-outline mb-2 md:btn-md ${isMobile ? "btn-sm" : ""}`}
              >
                {"<"}
              </button>
              <button
                onClick={handleNext}
                disabled={currentPage === totalPages}
                className={`join-item btn btn-outline mb-2 md:btn-md ${isMobile ? "btn-sm" : ""}`}
              >
                {`>`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
