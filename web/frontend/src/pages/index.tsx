import Search from "@/components/Search";
import Calendar from "@/components/Calendar";
import CoursesTable from "@/components/CoursesTable";
import { useContext, useEffect, useRef, useState } from "react";
import { Course } from "@/utils/types";
import { convertToCalendar } from "@/utils/convert";
import Groups from "@/components/Groups";
import { io, Socket } from "socket.io-client";
import { AuthContext } from "./_app";
import html2canvas from "html2canvas-pro";
import { useTheme } from "next-themes";
import { showErrorToast, showInfoToast, showSuccessToast } from "@/utils/toast";

export default function HomePage() {
  const [addedCourses, setAddedCourses] = useState<Course[]>([]);
  const [resultCourses, setResultCourses] = useState<Course[] | null>(null);
  const [isMobile, setIsMobile] = useState<boolean>(
    typeof window !== "undefined" ? window.innerWidth < 640 : false
  );
  const [isShowGroup, setIsShowGroup] = useState(false);
  const [isInGroup, setIsInGroup] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const { user, isAuthenticated } = useContext(AuthContext);
  const { theme } = useTheme();

  useEffect(() => {
    const myCourses = localStorage.getItem("my_courses");
    const groupCourses = localStorage.getItem("group_courses");
    const savedGroupCode = localStorage.getItem("group_code");
    let courses: Course[] = [];

    if (groupCourses && groupCourses.length > 2) {
      courses = JSON.parse(groupCourses) as Course[];
      setIsInGroup(true);
    } else if (myCourses && myCourses.length > 2) {
      courses = JSON.parse(myCourses) as Course[];
      setIsInGroup(false);
    }
    if (courses && courses.length > 0) {
      setAddedCourses(courses);
    }

    if (savedGroupCode) {
      setIsInGroup(true);
      setAddedCourses(JSON.parse(groupCourses || "[]"));

      if (!socketRef.current) {
        socketRef.current = io("http://localhost:3000", {
          auth: { token: localStorage.getItem("access_token") },
        });
        socketListeners();
      }
      socketRef.current.emit("joinGroup", { groupCode: savedGroupCode, name: user?.fullname });
      getGroupCourses();
    }
  }, [user]);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 640);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const getGroupCourses = async () => {
    try {
      const response = await fetch("/api/group-courses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("access_token")}`,
        },
      });

      if (response.status === 200) {
        const data = await response.json();
        let groupCourses: any[] = [];
        data.groupCourses.forEach((c: any) => {
          const course: Course = JSON.parse(c.courseString) as Course;
          groupCourses.push({
            ...course,
          });
        });
        setAddedCourses(groupCourses);
        localStorage.setItem("group_courses", JSON.stringify(groupCourses));
        localStorage.setItem("group_code", data.groupCode);
        setResultCourses((prev) => {
          if (!prev) return prev;
          return prev.map((course) => {
            const isAdded = groupCourses.some((c) => c.id === course.id);
            return { ...course, isAdded };
          });
        });
      } else {
        localStorage.removeItem("group_courses");
        console.error("Failed to fetch group courses:", response.statusText);
        showErrorToast("A csoport kurzusainak lekérése sikertelen! Próbáld újra később!", theme!);
        setAddedCourses([]);
      }
    } catch (error) {
      console.error("Error fetching group courses:", error);
    }
  };

  const socketListeners = () => {
    if (!socketRef.current) return;

    socketRef.current.once("connect", () => {
      const savedGroupCode = localStorage.getItem("group_code");
      if (savedGroupCode) {
        socketRef.current?.emit("joinGroup", { groupCode: savedGroupCode, name: user?.fullname });
      }
    });

    socketRef.current.on("error", (error: string) => {
      console.error("Socket error:", error);
    });

    socketRef.current.once("joinedGroup", (groupCode: string) => {
      const gc = localStorage.getItem("group_code");
      if (!gc) {
        localStorage.setItem("group_code", groupCode);
      }
    });

    socketRef.current.on("groupMessage", (message: string) => {
      showInfoToast(message, theme!);
    });

    socketRef.current.on("courseAdded", (course: Course) => {
      setAddedCourses((prev) => {
        const alreadyThere = prev.some((c) => c.id === course.id);
        if (alreadyThere) return prev;
        const updated = [...prev, { ...course, isAdded: true }];
        localStorage.setItem("group_courses", JSON.stringify(updated));
        return updated;
      });

      setResultCourses((prev) => {
        if (!prev) return prev;
        return prev.map((c) => (c.id === course.id ? { ...c, isAdded: true } : c));
      });
    });

    socketRef.current.on("courseRemoved", (course: Course) => {
      setAddedCourses((prev) => {
        const updated = prev.filter((c) => c.id !== course.id);
        localStorage.setItem("group_courses", JSON.stringify(updated));
        return updated;
      });

      setResultCourses((prev) => {
        if (!prev) return prev;
        return prev.map((c) => (c.id === course.id ? { ...c, isAdded: false } : c));
      });
    });

    socketRef.current.on("userDisconnected", () => {
      getGroupCourses();
    });
  };

  const joinGroup = (groupCode: string) => {
    if (!socketRef.current) {
      socketRef.current = io("http://localhost:3000", {
        auth: { token: localStorage.getItem("access_token") },
      });
      socketListeners();
    }

    if (socketRef.current) {
      socketRef.current.emit("joinGroup", { groupCode, name: user?.fullname });
    }
    setIsInGroup(true);
    void getGroupCourses();
  };

  const createGroup = () => {
    if (!socketRef.current) {
      socketRef.current = io("http://localhost:3000", {
        auth: { token: localStorage.getItem("access_token") },
      });
      socketListeners();
    }

    if (socketRef.current?.connected) {
      setIsInGroup(true);
    }

    setAddedCourses([]);
    setResultCourses((prev) => {
      if (!prev) return prev;
      return prev.map((course) => {
        return { ...course, isAdded: false };
      });
    });

    showInfoToast("Sikeresen létrehoztad a csoportod!", theme);
  };

  const leaveGroup = () => {
    if (socketRef.current?.connected) {
      socketRef.current.emit("leaveGroup");
      socketRef.current.disconnect();
      socketRef.current = null;
      setAddedCourses([]);
      localStorage.removeItem("group_courses");
      localStorage.removeItem("group_code");
      setIsInGroup(false);
    }

    const myCourses = localStorage.getItem("my_courses");
    if (myCourses && myCourses.length > 2) {
      const parsedCourses = JSON.parse(myCourses) as Course[];
      setAddedCourses(parsedCourses);

      setResultCourses((prev) => {
        if (!prev) return prev;
        return prev.map((course) => {
          const isAdded = parsedCourses.some((c) => c.id === course.id);
          return { ...course, isAdded };
        });
      });
    } else {
      setResultCourses((prev) => {
        if (!prev) return prev;
        return prev.map((course) => ({ ...course, isAdded: false }));
      });
    }

    showInfoToast("Sikeresen kiléptél a csoportból!", theme!);
  };

  const handleClick = async (course: Course) => {
    if (isInGroup) {
      let url;
      if (course.isAdded) {
        url = "/api/group-course-remove";
      } else {
        url = "/api/group-course-add";
      }

      course = { ...course, position: 0};
      try {
        const response = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("access_token")}`,
          },
          body: JSON.stringify({ course: { ...course, isAdded: !course.isAdded } }),
        });

        const data = await response.json();
        if (response.status !== 200 && response.status !== 201) {
          showErrorToast("Hiba történt a kurzus módosítása során!", theme);
          console.error("Error modify course:", data);
        }

        const c = { ...course, isAdded: !course.isAdded };

        if (socketRef.current?.connected) {
          const event = !course.isAdded ? "addCourse" : "removeCourse";
          socketRef.current.emit(event, {
            course: c,
            groupCode: data.group.code,
          });
        }
      } catch (error) {
        console.error("Error adding course:", error);
        showErrorToast("Hiba történt a kurzus módosítása közben!", theme);
      }
    }

    setAddedCourses((prev) => {
      let updatedCourses;
      if (course.isAdded) {
        course.isAdded = !course.isAdded;
        updatedCourses = prev.filter((c) => c.id !== course.id);
      } else {
        course.isAdded = !course.isAdded;
        updatedCourses = [...prev, course];
      }

      if (!isInGroup) {
        localStorage.setItem("my_courses", JSON.stringify(updatedCourses));
      } else {
        localStorage.setItem("group_courses", JSON.stringify(updatedCourses));
      }
      return updatedCourses;
    });
  };

  const handleClear = () => {
    setAddedCourses([]);
    localStorage.removeItem("my_courses");
    setResultCourses((prev) => {
      prev?.map((course) => {
        course.isAdded = false;
        return course;
      });
      return prev;
    });

    showSuccessToast("Órarended törölve!", theme);
  };

  const saveCalendarAsImage = async () => {
    try {
      setIsSaving(true);
      const calendarElement = document.getElementById("my-calendar");
      if (!calendarElement) return;

      const originalWidth = calendarElement.style.width;
      if (!isMobile) {
        calendarElement.style.width = "100rem";
      } else {
        calendarElement.style.width = "50rem";
      }

      await new Promise((resolve) => setTimeout(resolve, 100));

      const canvas = await html2canvas(calendarElement, {
        backgroundColor: theme === "dark" ? "#222" : "#fff",
      });
      const image = canvas.toDataURL("image/png");

      calendarElement.style.width = originalWidth;

      const link = document.createElement("a");
      link.href = image;
      link.download = "calendar.png";
      link.click();
      link.remove();
    } catch (error) {
      console.error("Error saving calendar as image:", error);
      showErrorToast("Hiba történt a mentés során.", theme!);
    } finally {
      setIsSaving(false);
      showSuccessToast("Sikeres mentés!", theme!);
    }
  };

  return (
    <div className="flex flex-col bg-base-100 gap-4 text-base-content mx-4">
      <div className="w-full flex flex-col md:flex-row items-center justify-center mb-4 md:gap-3 lg:gap-6">
        <Search
          onSearchComplete={(courses) => {
            if (!courses || courses.length === 0) {
              showErrorToast("Nincsenek megjeleníthető adatok!", theme!);
              setResultCourses([]);
              return;
            }
            const updatedCourses: Course[] = courses.map((course) => {
              const isAdded = addedCourses.some((c) => c.id === course.id);
              return { ...course, isAdded };
            });
            setResultCourses(updatedCourses);
          }}
          setIsShowGroup={() => setIsShowGroup(!isShowGroup)}
        />
        {isShowGroup && (
          <Groups onCreateGroup={createGroup} onJoinGroup={joinGroup} onLeaveGroup={leaveGroup} />
        )}
      </div>

      {resultCourses && resultCourses.length > 0 && (
        <h1 className="text-2xl border-b pb-2">Keresés eredménye</h1>
      )}

      {resultCourses && (
        <CoursesTable courses={resultCourses} onCourseToggle={handleClick} isMobile={isMobile} />
      )}

      {resultCourses && resultCourses.length > 0 && (
        <Calendar
          events={convertToCalendar(resultCourses)}
          onEventClick={handleClick}
          resultCalendar
          isMobile={isMobile}
          setIsMobile={setIsMobile}
          onCourseClick={handleClick}
          isAuthenticated={isAuthenticated}
          isInGroup={isInGroup}
        />
      )}

      <h1 className="text-2xl border-b pb-2">Órarendem</h1>
      <CoursesTable
        courses={addedCourses}
        onCourseToggle={handleClick}
        clearCourses={handleClear}
        myTable
        isInGroup={isInGroup}
        isMobile={isMobile}
        onSaveCalendar={saveCalendarAsImage}
        isSaving={isSaving}
      />

      <Calendar
        events={convertToCalendar(addedCourses)}
        onEventClick={handleClick}
        isMobile={isMobile}
        setIsMobile={setIsMobile}
        onCourseClick={handleClick}
        isAuthenticated={isAuthenticated}
        isInGroup={isInGroup}
      />
    </div>
  );
}
