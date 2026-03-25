import { ThemeProvider, useTheme } from "next-themes";
import { useState, useEffect, createContext } from "react";
import { jwtDecode } from "jwt-decode";
import { User } from "@/utils/types";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { useAuthRedirect } from "@/hooks/useAuthRedirect";
import { Role } from "@/utils/types";
import "../styles/globals.css";
import { ToastContainer } from "react-toastify";
import { showInfoToast } from "@/utils/toast";
import { useRouter } from "next/router";
import Head from "next/head";

export const AuthContext = createContext({
  isAuthenticated: false,
  isAdmin: false,
  user: null as User | null,
  handleLogout: () => {},
  role: "guest" as Role,
});

function MyApp({ Component, pageProps }: any) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [mounted, setMounted] = useState(false);
  const [role, setRole] = useState<Role>("guest");
  const router = useRouter();

  useAuthRedirect(setIsAuthenticated, setIsAdmin, setRole);

  useEffect(() => {
    const initialize = async () => {
      setMounted(true);
      await handleLogin(localStorage.getItem("access_token") || "");
    };
    initialize();
  }, []);

  const handleLogin = async (token: string) => {
    if (!token) {
      setIsAuthenticated(false);
      setIsAdmin(false);
      setUser(null);
      return;
    }

    const decodedToken: { role?: string; neptunCode?: string } = jwtDecode(token);
    setIsAuthenticated(true);
    setIsAdmin(decodedToken.role === "admin");
    const response = await fetch("/api/verify-user", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    const data = await response.json();
    setUser(data.user);
  };

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("group_code");
    localStorage.removeItem("group_courses");
    setUser(null);
    setIsAuthenticated(false);
    setIsAdmin(false);
    const theme = localStorage.getItem("theme") || "dark";
    showInfoToast("Sikeres kijelentkezés!", theme);
    router.push("/");
  };

  if (!mounted) {
    return <div className="bg-base-100 text-base-content h-screen w-screen"></div>;
  }

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        isAdmin,
        user,
        handleLogout,
        role,
      }}
    >
      <ThemeProvider enableSystem={true} attribute="data-theme">
        <Head>
          <title>Szakdolgozat</title>
        </Head>
        <div className="bg-base-100 text-base-content">
          <Navbar isLoggedIn={isAuthenticated} isAdmin={isAdmin} onLogout={handleLogout} />
          <Component {...pageProps} />
          <Footer />
        </div>
        <ToastContainer />
      </ThemeProvider>
    </AuthContext.Provider>
  );
}

export default MyApp;
