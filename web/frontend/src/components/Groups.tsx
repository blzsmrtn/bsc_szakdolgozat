import { useState } from "react";

export default function Groups({
  onCreateGroup,
  onJoinGroup,
  onLeaveGroup,
}: {
  onCreateGroup: () => void;
  onJoinGroup: (groupCode: string) => void;
  onLeaveGroup: () => void;
}) {
  const [groupCode, setGroupCode] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isJoiningLoading, setIsJoiningLoading] = useState(false);
  const [isCreatingLoading, setIsCreatingLoading] = useState(false);
  const [isLeavingLoading, setIsLeavingLoading] = useState(false);

  const createGroup = async () => {
    setIsCreatingLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`/api/group-create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("access_token")}`,
        },
      });

      if (response.status !== 201 && !response.ok) {
        console.error("Failed to join group:", response.statusText);
        setError("Hiba a csoport létrehozásakor!");
        return;
      }

      const data = await response.json();
      if (response.status === 201) {
        setSuccess("Sikeres csoport létrehozás!\nCsatlakozási kód: " + data);
        onJoinGroup(data);
        onCreateGroup();
      } else {
        setSuccess("Már tagja vagy egy csoportnak!\nA csatlakozási kódja: " + data);
      }
    } catch (error) {
      console.error("Error creating group:", error);
      setError("A csoporthoz való csatlakozás sikertelen.");
    } finally {
      setIsCreatingLoading(false);
    }
  };

  const joinGroup = async () => {
    if (!groupCode.trim()) return;
    setError("");
    setSuccess("");
    setIsJoiningLoading(true);

    try {
      const response = await fetch(`/api/group-join`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("access_token")}`,
        },
        body: JSON.stringify({ groupCode: groupCode.trim() }),
      });

      if (response.status === 200) {
        setSuccess("Már tagja vagy a csoportnak!");
        setGroupCode("");
      } else if (response.status === 201) {
        setSuccess("Sikeresen csatlakoztál a csoporthoz!");
        onJoinGroup(groupCode.trim());
        setGroupCode("");
      } else {
        console.error("Failed to join group:", response.statusText);
        setError("A csoport nem található!");
        return;
      }
    } catch (error) {
      console.error("Error joining group:", error);
      setError("A csoporthoz való csatlakozás sikertelen.");
    } finally {
      setIsJoiningLoading(false);
    }
  };

  const leaveGroup = async () => {
    setError("");
    setSuccess("");
    setIsLeavingLoading(true);

    try {
      const response = await fetch(`/api/group-leave`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("access_token")}`,
        },
      });

      if (response.status === 202) {
        setError("Nem vagy tagja csoportnak!");
      } else if (response.status === 204) {
        setSuccess("Sikeresen elhagytad a csoportot!");
        onLeaveGroup();
      } else {
        console.error("Failed to leave group:", response.statusText);
        setError("A csoport elhagyása sikertelen.");
      }
    } catch (error) {
      console.error("Error leaving group:", error);
      setError("A csoport elhagyása sikertelen.");
    } finally {
      setIsLeavingLoading(false);
      localStorage.removeItem("group_code");
    }
  };

  return (
    <div className="w-80 sm:w-md md:w-sm p-4 rounded-lg shadow-md bg-base-200">
      <div className="w-full flex sm:flex-row justify-between items-center mb-4 gap-4">
        <h1 className="text-xl font-bold">Csoportok</h1>
        <button
          className="btn btn-sm btn-error w-36 sm:w-40"
          onClick={leaveGroup}
          disabled={isJoiningLoading || isCreatingLoading || isLeavingLoading}
        >
          {isLeavingLoading ? (
            <span className="loading loading-spinner loading-sm"></span>
          ) : (
            "Kilépés a csoportból"
          )}
        </button>
      </div>
      {error && <span className="text-error text-sm">{error}</span>}

      {success && (
        <div className="text-success text-sm">
          {success.split("\n").map((line, index) => (
            <div key={index}>{line}</div>
          ))}
        </div>
      )}

      <button
        className="btn btn-sm w-full btn-primary my-3"
        onClick={createGroup}
        disabled={isCreatingLoading || isJoiningLoading || isLeavingLoading}
      >
        {isCreatingLoading ? (
          <span className="loading loading-spinner loading-sm"></span>
        ) : (
          "Új csoport létrehozása"
        )}
      </button>
      <form onClick={joinGroup}>
        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <input
            type="text"
            placeholder="Csoport kód"
            className="input flex-1 py-2"
            value={groupCode}
            onChange={(event) => setGroupCode(event.target.value)}
          />
          <button
            className="btn btn-sm btn-primary w-full sm:w-auto"
            disabled={
              !groupCode.trim() || isJoiningLoading || isCreatingLoading || isLeavingLoading
            }
          >
            {isJoiningLoading ? (
              <span className="loading loading-spinner loading-sm"></span>
            ) : (
              "Csatlakozás csoporthoz"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
