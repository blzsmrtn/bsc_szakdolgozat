import React, { useState, FormEvent } from "react";
import { useRouter } from "next/router";
import { validateInputs } from "../utils/validation";
import { showErrorToast, showSuccessToast } from "@/utils/toast";
import { useTheme } from "next-themes";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [inputErrors, setInputErrors] = useState({
    title: "",
    email: "",
    password: "",
  });
  const router = useRouter();
  const { theme } = useTheme();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setInputErrors({
      title: "",
      email: "",
      password: "",
    });

    if (!(await checkInputs())) {
      showErrorToast("Sikertelen bejelentkezés!", theme!);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      if (!response.ok) {
        setInputErrors((prev) => ({
          ...prev,
          title: "Hibás email vagy jelszó!",
        }));

        showErrorToast("Sikertelen bejelentkezés!", theme!);
        return;
      }

      localStorage.setItem("access_token", data.access_token);
      router.push("/");
      showSuccessToast("Sikeres bejelentkezés!", theme!);
    } catch (error: any) {
      console.error("Error:", error);
      showErrorToast("Hiba történt a bejelentkezés során.", theme!);
    } finally {
      setLoading(false);
    }
  };

  const checkInputs = async (): Promise<boolean> => {
    const errors = validateInputs({ email, password });
    setInputErrors({
      title: "",
      email: errors.email || "",
      password: errors.password || "",
    });

    return Object.keys(errors).length === 0;
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-base-200 text-base-content">
      <div className="card w-full max-w-md shadow-md bg-base-100 p-8 space-y-6">
        <h2 className="text-2xl font-bold text-center">Bejelentkezés</h2>
        {inputErrors.title && <p className="text-error text-sm mt-1 ms-1">{inputErrors.title}</p>}
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="email" className="block text-sm font-medium">
              Email:
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="input input-bordered w-full"
            />
            {inputErrors.email && (
              <p className="text-error text-sm mt-1 ms-1">{inputErrors.email}</p>
            )}
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium">
              Jelszó:
            </label>
            <div className="relative w-full">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="input input-bordered w-full"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-3 flex items-center text-gray-500"
              >
                {showPassword ? (
                  // Source: https://lucide.dev/icons/eye
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                ) : (
                  // Source: https://lucide.dev/icons/eye-off
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
                    <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
                    <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
                    <path d="m2 2 20 20" />
                  </svg>
                )}
              </button>
            </div>
            {inputErrors.password && (
              <p className="text-error text-sm mt-1 ms-1">{inputErrors.password}</p>
            )}
          </div>

          <button type="submit" className="btn btn-primary w-full">
            {loading ? (
              <span className="loading loading-spinner loading-md"></span>
            ) : (
              "Bejelentkezés"
            )}
          </button>
        </form>

        <p className="text-center text-sm">
          Nincs még fiókod?
          <button
            type="button"
            className="btn btn-link p-0 ml-1"
            onClick={() => router.push("/register")}
          >
            Regisztráció
          </button>
        </p>
      </div>
    </div>
  );
}
