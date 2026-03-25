import { useState, useEffect } from "react";
import ThemeToggle from "./ThemeToggle";

export default function Navbar({
  isLoggedIn,
  isAdmin,
  onLogout,
}: {
  isLoggedIn: boolean;
  isAdmin: boolean;
  onLogout: () => void;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return (
    <div className="navbar bg-base-300 shadow-sm">
      <div className="navbar-start">
        <div className="dropdown">
          <div tabIndex={0} role="button" className="btn btn-ghost sm:hidden">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              {" "}
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 6h16M4 12h8m-8 6h16"
              />{" "}
            </svg>
          </div>
          <ul
            tabIndex={0}
            className="menu menu-sm dropdown-content bg-base-100 rounded-box z-1 mt-3 w-52 p-2 shadow"
          >
            {isAdmin && isLoggedIn && (
              <li>
                <a className="" href="/dashboard">
                  Kezelőfelület
                </a>
              </li>
            )}

            {isLoggedIn ? (
              <>
                <li>
                  <a className="" href="/profile">
                    Profil
                  </a>
                </li>
                <li>
                  <a className="" onClick={onLogout} href="/">
                    Kijelentkezés
                  </a>
                </li>
              </>
            ) : (
              <li>
                <a className="" href="/login">
                  Bejelentkezés
                </a>
              </li>
            )}
          </ul>
        </div>
        <a className="btn btn-outline border-2 rounded-md text-lg" href="/">
          Órarend tervező
        </a>
        {isAdmin && isLoggedIn && (
          <a
            className="btn btn-outline rounded-md hidden sm:flex ms-3"
            href="/dashboard"
          >
            Kezelőfelület
          </a>
        )}
      </div>
      <div className="navbar-end me-4 sm:me-0">
        <ThemeToggle />
        {isLoggedIn ? (
          <>
            <a
              className="btn btn-outline rounded-md hidden sm:flex mx-3"
              href="/profile"
            >
              Profil
            </a>
            <a
              className="btn btn-outline rounded-md hidden sm:flex"
              onClick={onLogout}
            >
              Kijelentkezés
            </a>
          </>
        ) : (
          <a
            className="btn btn-outline rounded-md hidden sm:flex font-bold mx-3"
            href="/login"
          >
            Bejelentkezés
          </a>
        )}
      </div>
    </div>
  );
}
