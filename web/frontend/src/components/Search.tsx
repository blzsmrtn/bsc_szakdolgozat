import React, { useContext, useEffect, useState } from "react";
import { addPositionToCourses, parseToCourses } from "@/utils/convert";
import { Course } from "@/utils/types";
import { AuthContext } from "@/pages/_app";

export default function Search({
  onSearchComplete,
  setIsShowGroup,
}: {
  onSearchComplete: (tableEvents: Course[]) => void;
  setIsShowGroup: () => void;
}) {
  const [searchMode, setSearchMode] = useState("");
  const [semester, setSemester] = useState("");
  const [searchText, setSearchText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { isAuthenticated } = useContext(AuthContext);

  useEffect(() => {
    setSearchMode(getSearchTypes()[0]);
    setSemester(getSemesters()[0]);
  }, []);

  const getSemesters = () => {
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth();
    const semesters = [];
    if (currentMonth < 6) {
      semesters.push(`${currentYear - 1}-${currentYear}-2`);
      semesters.push(`${currentYear - 1}-${currentYear}-1`);
      semesters.push(`${currentYear - 2}-${currentYear - 1}-2`);
    } else {
      semesters.push(`${currentYear}-${currentYear + 1}-1`);
      semesters.push(`${currentYear - 1}-${currentYear}-2`);
      semesters.push(`${currentYear - 1}-${currentYear}-1`);
    }
    return semesters;
  };

  const getSearchTypes = () => {
    return ["Keresés tárgyra", "Keresés oktatóra"];
  };

  const sendRequestToElte = async () => {
    try {
      let mode;
      if (searchMode === "Keresés tárgyra") {
        mode = ["keresnevre", "keres_kod_azon"];
      } else if (searchMode === "Keresés oktatóra") {
        mode = ["keres_okt", "keres_oktnk"];
      } else {
        console.error("Invalid search mode:", searchMode);
        return null;
      }

      let response;
      for (const m of mode) {
        if (!m) {
          console.error("Invalid search mode:", m);
          return null;
        }

        const url = `/api/proxy?f=${semester}&m=${m}&k=${encodeURIComponent(searchText.trim())}`;

        response = await fetch(url, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          console.error("HTTP Error:", response.status, response.statusText);
        } else {
          break;
        }
      }

      if (response && response.status === 500) {
        console.error("No response from server.");
        return parseToCourses();
      }
      if (response && response.status === 200) {
        return parseToCourses(await response.text());
      }
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const fetchCourseCode = async (): Promise<string | null> => {
    const token = localStorage.getItem("access_token");
    if (!token) {
      console.error("No access token found in local storage.");
      return null;
    }

    try {
      const response = await fetch("/api/course-code", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ searchText: searchText.trim() }),
      });

      if (!response.ok) {
        console.error("HTTP Error:", response.status, response.statusText);
        return null;
      }

      return await response.json();
    } catch (error) {
      console.error("Error fetching course position:", error);
      return null;
    }
  };

  const fetchCoursePositions = async (): Promise<Course[] | null> => {
    const code = await fetchCourseCode();
    if (!code) {
      console.error("No course code found.");
      return null;
    }

    const token = localStorage.getItem("access_token");
    if (!token) {
      console.error("No access token found in local storage.");
      return null;
    }

    try {
      const response = await fetch("/api/course-positions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ code }),
      });

      if (response.status !== 200 && response.status !== 202) {
        console.error("HTTP Error:", response.status, response.statusText);
        return null;
      }

      return await response.json();
    } catch (error) {
      console.error("Error fetching course positions:", error);
      return null;
    }
  };

  const convertToCourses = async () => {
    setIsLoading(true);
    try {
      const positions = await fetchCoursePositions();
      const coursesData = await sendRequestToElte();

      if (!coursesData) {
        console.error("No courses found.");
        onSearchComplete([]);
        return;
      }
      const courses = addPositionToCourses(coursesData, positions);
      onSearchComplete(courses);
    } catch (error) {
      console.error("Error building calendar and table:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 items-center justify-center py-4 bg-base-100 text-base-content sm:flex-row">
      <div className="w-80 sm:w-md md:w-sm lg:w-xl p-4 rounded-lg shadow-md bg-base-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">Keresés</h2>
          {/* {isAuthenticated && (
            <button className="btn btn-primary btn-sm" onClick={setIsShowGroup}>
              +
            </button>
          )} */}
        </div>
        <form className="form-control mb-4" onSubmit={(e) => e.preventDefault()}>
          <label className="input w-full">
            <svg
              className="h-[1em] opacity-50 text-base-content"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
            >
              <g
                strokeLinejoin="round"
                strokeLinecap="round"
                strokeWidth="2.5"
                fill="none"
                stroke="currentColor"
              >
                <circle cx="11" cy="11" r="8"></circle>
                <path d="m21 21-4.3-4.3"></path>
              </g>
            </svg>
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="grow bg-base-100 text-base-content"
            />
          </label>
          <div className="flex flex-col sm:flex-row items-center justify-between mt-4 gap-4">
            <fieldset className="fieldset w-full sm:w-1/2">
              <legend className="fieldset-legend">Keresés típusa</legend>
              <select
                value={searchMode}
                onChange={(e) => setSearchMode(e.target.value)}
                className="select"
              >
                {getSearchTypes().map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </fieldset>
            <fieldset className="fieldset w-full sm:w-1/2">
              <legend className="fieldset-legend">Félév</legend>
              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="select"
              >
                {getSemesters().map((semester) => (
                  <option key={semester} value={semester}>
                    {semester}
                  </option>
                ))}
              </select>
            </fieldset>
          </div>
          <div className="flex mt-4">
            <button
              type="submit"
              onClick={async () => {
                await convertToCourses();
              }}
              className="btn btn-primary w-full"
              disabled={!searchText.trim() || isLoading}
            >
              {isLoading ? (
                <span className="loading loading-spinner loading-md" />
              ) : (
                <span>Keresés</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
