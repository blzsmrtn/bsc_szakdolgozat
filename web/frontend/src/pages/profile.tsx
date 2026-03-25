import { User } from "@/utils/types";
import { FormEvent, useContext, useEffect, useState } from "react";
import { useRouter } from "next/router";
import { AuthContext } from "./_app";
import { validateInputs } from "@/utils/validation";
import { showErrorToast, showInfoToast } from "@/utils/toast";
import { useTheme } from "next-themes";

export default function Profile() {
  const router = useRouter();
  const [fullname, setFullname] = useState("");
  const [neptunCode, setNeptunCode] = useState("");
  const [email, setEmail] = useState("");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [userData, setUserData] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [userError, setUserError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [inputErrors, setInputErrors] = useState({
    fullname: "",
    neptunCode: "",
    email: "",
    oldPassword: "",
    newPassword: "",
  });
  const [userSuccess, setUserSuccess] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const { isAdmin } = useContext(AuthContext);
  const { theme } = useTheme();

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (!token) {
      router.replace("/login");
    }
  }, [router]);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const token = localStorage.getItem("access_token");
      if (!token) {
        console.error("No token found");
        return;
      }

      const response = await fetch("/api/verify-user", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = (await response.json()).user as User;
      if (response.status !== 200 || !data) {
        console.error("Failed to fetch user data:", response.statusText);
        localStorage.removeItem("access_token");
        localStorage.removeItem("group_code");
        localStorage.removeItem("group_courses");
        router.replace("/");
        showErrorToast("Sikertelen azonosítás!", theme);
        return;
      }
      setUserData(data);
      setFullname(data.fullname);
      setNeptunCode(data.neptunCode);
      setEmail(data.email);
    } catch (error) {
      console.error("Error loading user data:", error);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isAdmin) return;
    setInputErrors({
      fullname: "",
      neptunCode: "",
      email: "",
      oldPassword: "",
      newPassword: "",
    });
    setUserSuccess("");
    setUserError("");
    setPasswordError("");
    setPasswordSuccess("");
    setLoading(true);
    if (!userData) return;

    const token = localStorage.getItem("access_token");
    if (!token) {
      console.error("No token found in local storage");
      return;
    }

    const errors = validateInputs({
      fullname,
      neptunCode,
      email,
    });

    setInputErrors({
      fullname: errors.fullname || "",
      neptunCode: errors.neptunCode || "",
      email: errors.email || "",
      oldPassword: "",
      newPassword: "",
    });

    if (errors.fullname || errors.neptunCode || errors.email) {
      setLoading(false);
      setUserError("Sikertelen mentés!");
      return;
    }

    try {
      const response = await fetch(`/api/user-update`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          id: userData.id,
          fullname: fullname.trim(),
          email: email.trim(),
          neptunCode: neptunCode.trim(),
        }),
      });
      const data = await response.json();
      if (response.ok) {
        setUserSuccess("Sikeresen mentve!");
        setUserData((prev) => ({
          ...prev!,
          fullname: fullname.trim(),
          email: email.trim(),
          neptunCode: neptunCode.trim(),
        }));
      } else {
        if (data.error.includes("email")) {
          setInputErrors((prev) => ({ ...prev, email: "Ez az email cím már használatban van!" }));
        }
        if (data.error.includes("neptun")) {
          setInputErrors((prev) => ({
            ...prev,
            neptunCode: "Ez a Neptun kód már használatban van!",
          }));
        }
        setUserError("Sikertelen mentés!");
      }
    } catch (error) {
      console.error("Error saving user:", error);
      setUserError("Sikertelen mentés! Próbáld újra később.");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setInputErrors({
      fullname: "",
      neptunCode: "",
      email: "",
      oldPassword: "",
      newPassword: "",
    });
    setPasswordSuccess("");
    setPasswordError("");
    setUserError("");
    setUserSuccess("");
    setLoading(true);

    if (oldPassword === "") {
      setInputErrors((prev) => ({
        ...prev,
        oldPassword: "Kötelező mező!",
      }));
      setLoading(false);
      return;
    }

    const newPasswordError = validateInputs({
      password: newPassword,
    });

    setInputErrors((prev) => ({
      ...prev,
      newPassword: newPasswordError.password || "",
    }));

    if (newPasswordError.password) {
      setLoading(false);
      setPasswordError("Sikertelen jelszó változtatás!");
      return;
    }

    try {
      const token = localStorage.getItem("access_token");
      if (!token) {
        console.error("No token found");
        return;
      }

      const response = await fetch("/api/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ oldPassword, newPassword }),
      });

      if (response.status !== 200) {
        console.error("Failed to change password:", response.statusText);
        if (response.status === 400) {
          setInputErrors((prev) => ({
            ...prev,
            oldPassword: "Hibás jelszó!",
          }));
          return setPasswordError("Sikertelen jelszó változtatás!");
        }
      }

      setOldPassword("");
      setNewPassword("");
      setPasswordSuccess("Sikeresen megváltoztatta a jelszavát!");
      setShowNewPassword(false);
      setShowOldPassword(false);
    } catch (error) {
      console.error("Error changing password:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setUserError("");
    setUserSuccess("");
    setPasswordError("");
    setPasswordSuccess("");
    setLoading(true);

    try {
      const token = localStorage.getItem("access_token");
      if (!token) {
        console.error("No token found");
        return;
      }

      const response = await fetch("/api/user-delete", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id: userData?.id }),
      });

      if (response.status !== 200) {
        console.error("Failed to delete user:", response.statusText);
        setUserError("Sikertelen fiók törlés!");
        return;
      }
      localStorage.removeItem("access_token");
      localStorage.removeItem("group_code");
      localStorage.removeItem("group_courses");
      router.replace("/");
      showInfoToast("Fiók törölve!", theme);
    } catch (error) {
      showErrorToast("Sikertelen fiók törlés!", theme);
      console.error("Error deleting user:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center p-8 min-h-screen bg-base-200 text-base-content">
      {userData ? (
        <div className="card w-full max-w-lg shadow-md bg-base-100 p-5 space-y-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold">Profilom</h2>
            <button className="btn btn-error w-30" onClick={handleDelete} disabled={loading}>
              {loading ? (
                <span className="loading loading-spinner loading-md"></span>
              ) : (
                "Fiók törlése"
              )}
            </button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {userError && <p className="text-error text-sm">{userError}</p>}
            {userSuccess && <p className="text-success text-sm">{userSuccess}</p>}

            <div>
              <label htmlFor="name" className="block text-sm font-medium">
                Név:
              </label>
              <input
                type="text"
                id="name"
                value={fullname}
                onChange={(e) => setFullname(e.target.value)}
                disabled={!isAdmin}
                className="input input-bordered w-full"
              />
              {inputErrors.fullname && (
                <p className="text-error text-sm mt-1 ms-1">{inputErrors.fullname}</p>
              )}
            </div>
            <div>
              <label htmlFor="name" className="block text-sm font-medium">
                Neptun kód:
              </label>
              <input
                type="text"
                id="name"
                value={neptunCode}
                onChange={(e) => setNeptunCode(e.target.value.toUpperCase())}
                disabled={!isAdmin}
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
                disabled={!isAdmin}
                className="input input-bordered w-full"
              />
              {inputErrors.email && (
                <p className="text-error text-sm mt-1 ms-1">{inputErrors.email}</p>
              )}
            </div>
            {isAdmin && (
              <button type="submit" className="btn btn-primary w-full" disabled={loading}>
                {loading ? <span className="loading loading-spinner loading-md"></span> : "Mentés"}
              </button>
            )}
          </form>

          <h3 className="text-xl font-bold mt-2">Jelszó változtatás</h3>

          <form className="space-y-4" noValidate onSubmit={handlePasswordChange}>
            {passwordError && <p className="text-error text-sm">{passwordError}</p>}
            {passwordSuccess && <p className="text-success text-sm">{passwordSuccess}</p>}

            <div>
              <label htmlFor="password" className="block text-sm font-medium">
                Régi jelszó:
              </label>
              <div className="relative w-full">
                <input
                  type={showOldPassword ? "text" : "password"}
                  id="password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  required
                  className="input input-bordered w-full"
                />
                <button
                  type="button"
                  onClick={() => setShowOldPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-3 flex items-center text-gray-500"
                >
                  {showOldPassword ? (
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
              {inputErrors.oldPassword && (
                <p className="text-error text-sm mt-1 ms-1">{inputErrors.oldPassword}</p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium">
                Új jelszó:
              </label>
              <div className="relative w-full">
                <input
                  type={showNewPassword ? "text" : "password"}
                  id="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  className="input input-bordered w-full"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-3 flex items-center text-gray-500"
                >
                  {showNewPassword ? (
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
              {inputErrors.newPassword && (
                <p className="text-error text-sm mt-1 ms-1">{inputErrors.newPassword}</p>
              )}
            </div>

            <button type="submit" className="btn btn-primary w-full" disabled={loading}>
              {loading ? (
                <span className="loading loading-spinner loading-md"></span>
              ) : (
                "Jelszó megváltoztatása"
              )}
            </button>
          </form>
        </div>
      ) : (
        <div className="flex w-80 flex-col gap-4">
          <div className="skeleton h-40 w-full"></div>
          <div className="skeleton h-8 w-28"></div>
          <div className="skeleton h-8 w-44"></div>
          <div className="skeleton h-8 w-full"></div>
          <div className="skeleton h-8 w-full"></div>
        </div>
      )}
    </div>
  );
}
