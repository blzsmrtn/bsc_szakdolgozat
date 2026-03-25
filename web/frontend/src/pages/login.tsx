import LoginForm from "@/components/LoginForm";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const token = localStorage.getItem("access_token");
    if (token) {
      setIsAuthenticated(true);
      router.replace("/");
    }
  }, [router]);

  if (!mounted) {
    return <div className="bg-theme-background text-theme-foreground h-screen w-screen"></div>;
  }

  if (isAuthenticated) {
    return null;
  }

  return <LoginForm />;
}
