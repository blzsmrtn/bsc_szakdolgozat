import { showErrorToast, showSuccessToast } from "@/utils/toast";
import { User } from "@/utils/types";
import { validateInputs } from "@/utils/validation";
import { useTheme } from "next-themes";
import React, { useState } from "react";

export default function UserModal({
  isOpen,
  onClose,
  user,
  onSave,
}: {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  onSave: () => void;
}) {
  const [fullname, setFullname] = useState(user?.fullname || "");
  const [email, setEmail] = useState(user?.email || "");
  const [neptunCode, setNeptunCode] = useState(user?.neptunCode || "");
  const [loading, setLoading] = useState(false);
  const [inputErrors, setInputErrors] = useState({
    name: "",
    email: "",
    neptunCode: "",
  });
  const { theme } = useTheme();

  const saveUser = async () => {
    if (!user) return;
    setInputErrors({
      name: "",
      email: "",
      neptunCode: "",
    });

    const errors = validateInputs({ fullname, email, neptunCode });
    setInputErrors({
      name: errors.fullname || "",
      email: errors.email || "",
      neptunCode: errors.neptunCode || "",
    });

    if (errors.fullname || errors.neptunCode || errors.email) {
      showErrorToast("Sikertelen mentés!", theme);
      return;
    }

    const token = localStorage.getItem("access_token");
    if (!token) {
      console.error("No token found in local storage");
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`/api/user-update`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          id: user.id,
          fullname: fullname.trim(),
          email: email.trim(),
          neptunCode: neptunCode.trim(),
        }),
      });
      const data = await response.json();
      if (response.ok) {
        onSave();
        onClose();
        showSuccessToast("Sikeres mentés!", theme);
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
        showErrorToast("Sikertelen mentés!", theme);
      }
    } catch (error) {
      console.error("Error saving user:", error);
      showErrorToast("Sikertelen mentés!", theme);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !user) return null;

  return (
    <dialog id="my_modal_3" className="modal" open={isOpen}>
      <div className="modal-box w-72">
        <form method="dialog">
          <button
            className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2"
            onClick={onClose}
          >
            ✕
          </button>
        </form>
        <h3 className="font-bold text-lg">Felhasználó adatai</h3>
        <form method="dialog" className="modal-backdrop pt-6 gap-3 text-base-content">
          <div>
            <label htmlFor="name" className="block text-sm font-medium">
              Név:
            </label>
            <input
              type="text"
              id="name"
              value={fullname}
              onChange={(e) => setFullname(e.target.value)}
              className="input input-bordered w-full"
            />
            {inputErrors.name && <p className="text-error text-sm">{inputErrors.name}</p>}
          </div>
          <div>
            <label htmlFor="neptuncode" className="block text-sm font-medium">
              Neptun kód:
            </label>
            <input
              type="text"
              id="neptuncode"
              value={neptunCode}
              onChange={(e) => setNeptunCode(e.target.value.toUpperCase())}
              className="input input-bordered w-full"
            />
            {inputErrors.neptunCode && (
              <p className="text-error text-sm">{inputErrors.neptunCode}</p>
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
              className="input input-bordered w-full"
            />
            {inputErrors.email && <p className="text-error text-sm">{inputErrors.email}</p>}
          </div>
          <div className="modal-action flex justify-between mt-4">
            <button
              className="btn btn-primary"
              onClick={(e) => {
                e.preventDefault();
                saveUser();
              }}
              disabled={loading}
            >
              {loading ? <span className="loading loading-spinner loading-sm"></span> : "Mentés"}
            </button>
            <button
              className="btn"
              onClick={(e) => {
                e.preventDefault();
                onClose();
              }}
            >
              Bezárás
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
}
