import { Course } from "@/utils/types";
import React from "react";

export default function CourseModal({
  isOpen,
  onClose,
  event,
  onAddCourse,
  isAuthenticated,
  isInGroup,
}: {
  isOpen: boolean;
  isAuthenticated: boolean;
  isInGroup: boolean;
  onClose: () => void;
  event: Course | null;
  onAddCourse: (course: Course) => void;
}) {
  if (!isOpen || !event) return null;

  return (
    <dialog id="my_modal_3" className="modal" open={isOpen}>
      <div className="modal-box w-72">
        <form method="dialog">
          <button
            className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2"
            onClick={onClose}
          >
            ✕
          </button>
        </form>
        <h3 className="font-bold text-lg">
          #{event.courseId} {event.name} ({event.type})
        </h3>
        <p className="pt-4">Tárgykód: {event.code}</p>
        <p className="pt-2">
          Időpont: {event.time.day} {event.time.start} - {event.time.end}
        </p>
        {isAuthenticated && !isInGroup && (
          <div className="pt-2 flex flex-col">
            <span>
              Limit / Pozíció: {event.limit} / {event.position > 0 ? event.position : "-"}
            </span>
            <span className="text-sm">A pozíciók lekérhetőek a Neptunból!</span>
          </div>
        )}
        <p className="pt-2">Oktató neve: {event.teacher}</p>
        {event.note && <p className="pt-2">Megjegyzés: {event.note}</p>}
        <p className="pt-2">Helyszín: {event.location}</p>
        <form method="dialog" className="modal-backdrop pt-4 flex gap-3 justify-center">
          <button
            className="btn"
            onClick={(e) => {
              e.preventDefault();
              onClose();
            }}
          >
            Bezárás
          </button>
          <button
            className={`btn ${event.isAdded ? "btn-error" : "btn-success"}`}
            onClick={(e) => {
              e.preventDefault();
              onAddCourse(event);
              onClose();
            }}
          >
            {event.isAdded ? "Eltávolítás" : "Hozzáadás"}
          </button>
        </form>
      </div>
    </dialog>
  );
}
