import React, { useState, FormEvent } from "react";
import { useRouter } from "next/router";
import { validateInputs } from "@/utils/validation";
import { showErrorToast, showSuccessToast } from "@/utils/toast";
import { useTheme } from "next-themes";

export default function RegisterForm() {
  const [fullname, setFullname] = useState("");
  const [neptunCode, setNeptunCode] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [inputErrors, setInputErrors] = useState({
    fullname: "",
    neptunCode: "",
    email: "",
    password: "",
  });
  const router = useRouter();
  const { theme } = useTheme();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setInputErrors({
      fullname: "",
      neptunCode: "",
      email: "",
      password: "",
    });

    if (!(await checkInputs())) {
      showErrorToast("Sikertelen regisztráció!", theme);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ fullname, neptunCode, email, password }),
      });
      const data = await response.json();
      if (response.status !== 201 && !response.ok) {
        if (data.error.includes("email")) {
          setInputErrors((prev) => ({
            ...prev,
            email: "Ez az email már használatban van!",
          }));
          if (data.error.includes("neptun")) {
            setInputErrors((prev) => ({
              ...prev,
              neptunCode: "Ez a Neptun kód már használatban van!",
            }));
          }
        }
        showErrorToast("Sikertelen regisztráció!", theme);
        return;
      }

      router.push("/login");
      showSuccessToast("Sikeres regisztráció!", theme);
    } catch (error) {
      console.error("Error during registration:", error);
      showErrorToast("Sikertelen regisztráció!", theme);
    } finally {
      setLoading(false);
    }
  };

  const checkInputs = async (): Promise<boolean> => {
    const errors = validateInputs({ fullname, neptunCode, email, password });
    setInputErrors({
      fullname: errors.fullname || "",
      neptunCode: errors.neptunCode || "",
      email: errors.email || "",
      password: errors.password || "",
    });

    return Object.keys(errors).length === 0;
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-base-200 text-base-content">
      <div className="card w-full max-w-md shadow-md bg-base-100 p-8 space-y-6">
        <h2 className="text-2xl font-bold text-center">Regisztráció</h2>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="fullname" className="block text-sm font-medium">
              Teljes név:
            </label>
            <input
              type="text"
              id="fullname"
              value={fullname}
              onChange={(e) => setFullname(e.target.value)}
              required
              className="input input-bordered w-full"
            />
            {inputErrors.fullname && (
              <p className="text-error text-sm mt-1 ms-1">{inputErrors.fullname}</p>
            )}
          </div>
          <div>
            <label htmlFor="neptunCode" className="block text-sm font-medium">
              Neptun kód:
            </label>
            <input
              type="text"
              id="neptunCode"
              value={neptunCode}
              onChange={(e) => setNeptunCode(e.target.value.toUpperCase())}
              required
              className="input input-bordered w-full"
            />
            {inputErrors.neptunCode && (
              <p className="text-error text-sm mt-1 ms-1">{inputErrors.neptunCode}</p>
            )}
          </div>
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
                className="input input-bordered w-full pr-10"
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
              <span className="loading loading-spinner loading-sm"></span>
            ) : (
              "Regisztráció"
            )}
          </button>
        </form>
        <p className="text-center text-sm">
          Van már fiókod?
          <a href="/login" className="btn btn-link p-0 ml-1">
            Bejelentkezés
          </a>
        </p>
      </div>
    </div>
  );
}
