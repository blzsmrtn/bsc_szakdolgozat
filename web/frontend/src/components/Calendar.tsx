import FullCalendar from "@fullcalendar/react";
import timeGridPlugin from "@fullcalendar/timegrid";
import momentTimezonePlugin from "@fullcalendar/moment-timezone";
import huLocale from "@fullcalendar/core/locales/hu";
import { CalendarEvent, Course } from "@/utils/types";
import { useRef, useEffect, useState } from "react";
import { EventHoveringArg } from "@fullcalendar/core/index.js";
import Tooltip from "./Tooltip";
import { EventImpl } from "@fullcalendar/core/internal";
import { useSwipeable } from "react-swipeable";
import "../styles/calendar.css";
import CourseModal from "./CourseModal";

export default function Calendar({
  events,
  onEventClick,
  resultCalendar,
  isMobile,
  setIsMobile,
  onCourseClick,
  isInGroup,
  isAuthenticated,
}: {
  events: CalendarEvent[];
  onEventClick: (event: Course) => void;
  resultCalendar?: boolean;
  isMobile: boolean;
  isInGroup: boolean;
  isAuthenticated: boolean;
  setIsMobile: (isMobile: boolean) => void;
  onCourseClick: (course: Course) => void;
}) {
  const calendarRef = useRef<FullCalendar>(null);
  const [tooltipData, setTooltipData] = useState<{ title: string; reference: HTMLElement | null }>({
    title: "",
    reference: null,
  });
  const [eventsData, setEventsData] = useState<CalendarEvent[]>(events);
  const [selectedEvent, setSelectedEvent] = useState<Course | null>(null);
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 640;
      setIsMobile(mobile);
      const calendarApi = calendarRef.current?.getApi();
      if (calendarApi) {
        calendarApi.changeView(mobile ? "timeGridDay" : "timeGridWeek");
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    setEventsData(events);
  }, [events]);

  const handleEventClick = ({ event }: { event: EventImpl }) => {
    handleMouseLeave();
    const calendarEvent: CalendarEvent = {
      id: event.id,
      title: event.title,
      start: event.start!,
      end: event.end!,
      course: event.extendedProps?.course,
    };

    if (isMobile) {
      setSelectedEvent(calendarEvent.course);
    } else {
      onEventClick(calendarEvent.course);
    }
  };

  const handleMouseEnter = ({ event, el }: EventHoveringArg) => {
    setTooltipData({ title: event.title, reference: el });
  };

  const handleMouseLeave = () => {
    setTooltipData({ title: "", reference: null });
  };

  const goToNextDay = () => {
    const calendarApi = calendarRef.current?.getApi();
    if (!calendarApi) return;

    const dayOfWeek = currentDate.getDay();
    const nextDate = new Date(currentDate);

    if (dayOfWeek === 5) {
      nextDate.setDate(currentDate.getDate() - 4);
    } else {
      nextDate.setDate(currentDate.getDate() + 1);
    }

    calendarApi.gotoDate(nextDate);
    setCurrentDate(nextDate);
  };

  const goToPreviousDay = () => {
    const calendarApi = calendarRef.current?.getApi();
    if (!calendarApi) return;

    const dayOfWeek = currentDate.getDay();
    const prevDate = new Date(currentDate);

    if (dayOfWeek === 1) {
      prevDate.setDate(currentDate.getDate() + 4);
    } else {
      prevDate.setDate(currentDate.getDate() - 1);
    }

    calendarApi.gotoDate(prevDate);
    setCurrentDate(prevDate);
  };

  const swipeHandlers = useSwipeable({
    onSwipedLeft: goToNextDay,
    onSwipedRight: goToPreviousDay,
    preventScrollOnSwipe: true,
    trackMouse: true,
  });

  return (
    <div className="bg-base-200 text-base-content p-2 sm:p-4 mb-4 rounded-lg shadow-md overflow-x-auto">
      {isMobile && (
        <div className="flex justify-between items-center mb-2 px-1">
          <button className="btn btn-sm btn-outline" onClick={goToPreviousDay}>
            {"<"}
          </button>
          <button className="btn btn-sm btn-outline" onClick={goToNextDay}>
            {">"}
          </button>
        </div>
      )}

      <div
        {...(isMobile ? swipeHandlers : {})}
        id={resultCalendar ? "result-calendar" : "my-calendar"}
      >
        <FullCalendar
          ref={calendarRef}
          plugins={[timeGridPlugin, momentTimezonePlugin]}
          initialView={isMobile ? "timeGridDay" : "timeGridWeek"}
          weekends={false}
          events={eventsData}
          eventClassNames={(arg) => {
            const type = arg.event.extendedProps?.course.type;
            let classNames: string[] = ["event"];
            if (type === "gyakorlat") classNames.push("event-practise");
            if (type === "előadás") classNames.push("event-lecture");
            return classNames.join(" ");
          }}
          eventClick={(arg) => handleEventClick({ event: arg.event })}
          eventMouseEnter={handleMouseEnter}
          eventMouseLeave={handleMouseLeave}
          eventRemove={handleMouseLeave}
          headerToolbar={false}
          allDaySlot={false}
          slotMinTime="08:00:00"
          slotMaxTime="22:00:00"
          slotEventOverlap={false}
          locale={huLocale}
          dayHeaderClassNames="bg-base-300 text-sm sm:text-base"
          dayHeaderFormat={{ weekday: "long" }}
          slotLabelFormat={{
            hour: "numeric",
            minute: "2-digit",
          }}
          height="auto"
          slotDuration="00:20:00"
          eventContent={(e) => {
            const title = e.event.title || "";
            const lines = title.split("\n").map((line, index) => (
              <div key={index} className="whitespace-pre-wrap text-xs sm:text-sm">
                {line}
              </div>
            ));
            const isAdded = e.event.extendedProps?.course.isAdded;
            return (
              <div
                className={`fc-event-main-frame overflow-hidden px-1 py-0.5 ${
                  isAdded && resultCalendar ? "bg-gray-500 opacity-80" : ""
                }`}
              >
                <div>{lines}</div>
              </div>
            );
          }}
        />
      </div>

      {tooltipData.reference && !isMobile && (
        <Tooltip title={tooltipData.title} reference={tooltipData.reference} />
      )}

      {/* Modal for mobile */}
      {isMobile && selectedEvent && (
        <CourseModal
          isOpen={!!selectedEvent}
          onClose={() => setSelectedEvent(null)}
          event={selectedEvent}
          onAddCourse={onCourseClick}
          isInGroup={isInGroup}
          isAuthenticated={isAuthenticated}
        />
      )}
    </div>
  );
}
