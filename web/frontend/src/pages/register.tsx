import { useContext, useEffect } from "react";
import { useRouter } from "next/router";
import RegisterForm from "../components/RegisterForm";
import { AuthContext } from "./_app";

export default function RegisterPage() {
  const router = useRouter();
  const { isAuthenticated } = useContext(AuthContext);

  if (isAuthenticated) {
    return null;
  }

  useEffect(() => {
    if (isAuthenticated) {
      router.push("/");
    }
  }, [isAuthenticated, router]);

  return <RegisterForm />;
}
