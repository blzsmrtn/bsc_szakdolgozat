import { useEffect } from "react";
import { useRouter } from "next/router";
import { jwtDecode } from "jwt-decode";
import { Role } from "@/utils/types";

const getForbiddenRoutes = (role: Role): string[] => {
  switch (role) {
    case "guest":
      return ["/profile", "/dashboard"];
    case "user":
      return ["/dashboard", "/login", "/register"];
    case "admin":
      return ["/login", "/register"];
    default:
      return [];
  }
};

export function useAuthRedirect(
  setAuth: (auth: boolean) => void,
  setAdmin: (admin: boolean) => void,
  setRole: (role: Role) => void
) {
  const router = useRouter();
  const path = router.pathname;

  useEffect(() => {
    const token = localStorage.getItem("access_token");

    let role: Role = "guest";
    let isAuthenticated = false;
    let isAdmin = false;

    if (token) {
      try {
        const decoded: { role?: string } = jwtDecode(token);
        role = decoded.role === "admin" ? "admin" : "user";
        isAuthenticated = true;
        isAdmin = role === "admin";
      } catch (err) {
        console.error("Invalid token:", err);
      }
    }

    setAuth(isAuthenticated);
    setAdmin(isAdmin);
    setRole(role);

    const forbiddenRoutes = getForbiddenRoutes(role);
    if (forbiddenRoutes.includes(path)) {
      router.replace("/");
    }
  }, [path, router, setAuth, setAdmin, setRole]);
}
