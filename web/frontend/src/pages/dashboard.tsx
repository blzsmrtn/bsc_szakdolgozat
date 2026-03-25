import UserModal from "@/components/UserModal";
import { Group, GroupMember, User } from "@/utils/types";
import { useContext, useEffect, useState } from "react";
import { AuthContext } from "./_app";

export default function DashboardPage() {
  const [users, setUsers] = useState<User[] | null>(null);
  const [groups, setGroups] = useState<Group[] | null>(null);
  const [groupMembers, setGroupMembers] = useState<GroupMember[] | null>(null);
  const [loadings, setLoadings] = useState({
    users: false,
    groups: false,
    groupMembers: false,
  });
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [errors, setErrors] = useState({
    users: "",
    groups: "",
    groupMembers: "",
  });
  const token = localStorage.getItem("access_token");
  const { isAdmin } = useContext(AuthContext);
  const [myUser, setMyUser] = useState<User | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    if (!isAdmin) {
      return;
    }
    await getUsers();
    await getGroups();
    await getGroupMembers();
  };

  const getUsers = async () => {
    if (!token) {
      console.error("No token found in local storage");
      return;
    }
    try {
      setLoadings((prev) => ({ ...prev, users: true }));
      const response = await fetch("/api/user-all", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (!response.ok) {
        console.error("Error fetching users:", data.message || data.error);
        setErrors((prev) => ({ ...prev, users: "Felhasználók lekérése sikertelen!" }));
        return;
      }

      const { myUser, users }: { myUser: User; users: User[] } = data;
      setMyUser(myUser);
      users.sort((a, b) => a.fullname.localeCompare(b.fullname));
      setUsers(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      setErrors((prev) => ({
        ...prev,
        users: "Felhasználók lekérése sikertelen! Próbáld újra később!",
      }));
    } finally {
      setLoadings((prev) => ({ ...prev, users: false }));
    }
  };

  const getGroups = async () => {
    if (!token) {
      console.error("No token found in local storage");
      return;
    }
    try {
      setLoadings((prev) => ({ ...prev, groups: true }));
      const response = await fetch("/api/group-all", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (!response.ok) {
        console.error("Error fetching groups:", data.message);
        setErrors((prev) => ({ ...prev, groups: "Csoportok lekérése sikertelen!" }));
        return;
      }
      setGroups(data);
    } catch (error) {
      console.error("Error fetching groups:", error);
      setErrors((prev) => ({
        ...prev,
        groups: "Csoportok lekérése sikertelen! Próbáld újra később!",
      }));
    } finally {
      setLoadings((prev) => ({ ...prev, groups: false }));
    }
  };

  const getGroupMembers = async () => {
    if (!token) {
      console.error("No token found in local storage");
      return;
    }
    try {
      setLoadings((prev) => ({ ...prev, groupMembers: true }));
      const response = await fetch("/api/group-member-all", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (!response.ok && groups) {
        console.error("Error fetching group members:", data.message);
        setErrors((prev) => ({ ...prev, groupMembers: "Csoporttagok lekérése sikertelen!" }));
        return;
      }
      setGroupMembers(data);
    } catch (error) {
      console.error("Error fetching group members:", error);
      setErrors((prev) => ({
        ...prev,
        groupMembers: "Csoporttagok lekérése sikertelen! Próbáld újra később!",
      }));
    } finally {
      setLoadings((prev) => ({ ...prev, groupMembers: false }));
    }
  };

  const handleShowModal = (user: User) => {
    setIsOpen(true);
    setSelectedUser(user);
  };

  const handleDeleteUser = async (userId: number) => {
    if (!token) {
      console.error("No token found in local storage");
      return;
    }

    const response = await fetch("/api/user-delete", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ id: userId }),
    });

    const data = await response.json();
    if (response.ok) {
      setUsers((prev) => prev!.filter((user) => user.id !== userId));
      await fetchData();
    } else {
      console.error("Failed to delete user:", data.error);
    }
  };

  return (
    <>
      <div className="h-screen w-full bg-base-200 py-8 px-18">
        <div className="flex flex-col md:flex-row gap-12 items-center md:items-start">
          <ul className="list bg-base-100 rounded-box shadow-md w-full md:w-1/2">
            <li className="p-4 pb-2 text-lg tracking-wide">
              Felhasználók
              {loadings.users && <span className="loading loading-spinner loading-xs ms-2"></span>}
              {!loadings.users && users && users.length === 0 && !errors.users && (
                <p className="text-info text-sm py-2">Nincsenek más felhasználók!</p>
              )}
              {errors.users && <p className="text-error text-sm py-2">{errors.users}</p>}
            </li>

            {users &&
              users.length > 0 &&
              users.map((user) => {
                if (user.id === myUser?.id) return null;
                return (
                  <li key={user.id} className="list-row">
                    <div>
                      <div>{user.fullname}</div>
                      <div className="text-xs uppercase font-semibold opacity-60">
                        {user.neptunCode}
                      </div>
                    </div>
                    <div className="ml-auto">
                      <button
                        className="btn btn-square btn-accent ms-2"
                        onClick={() => handleShowModal(user)}
                      >
                        <svg
                          className="feather feather-edit"
                          fill="none"
                          height="24"
                          width="24"
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          viewBox="0 0 24 24"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </button>
                      <button
                        className="btn btn-square btn-error ms-2"
                        onClick={() => handleDeleteUser(user.id)}
                      >
                        <svg
                          width="22"
                          height="22"
                          viewBox="0 0 16 16"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="2" />
                          <path
                            d="M5 8H11"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                          />
                        </svg>
                      </button>
                    </div>
                  </li>
                );
              })}
          </ul>
          <div className="flex-1 h-full rounded-box shadow-md bg-base-100 p-4 w-full md:w-1/2">
            <div className="text-lg tracking-wide pb-2">
              Csoportok
              {loadings.groups && <span className="loading loading-spinner loading-xs ms-2"></span>}
            </div>
            <div className="join join-vertical bg-base-100 w-full rounded-box">
              {!loadings.groups && groups && groups.length === 0 && !errors.groups && (
                <p className="text-info text-sm py-2">Nincsenek csoportok!</p>
              )}
              {errors.groups && <span className="text-error text-sm">{errors.groups}</span>}
              {groups &&
                groups.length > 0 &&
                groups.map((group) => (
                  <div
                    key={group.id}
                    className="collapse collapse-arrow join-item border-base-300 border"
                  >
                    <input type="checkbox" name="my-accordion-4" />
                    <div className="collapse-title font-semibold">
                      [#{group.id}] {group.code}
                    </div>
                    <div className="collapse-content text-sm">
                      <div className="flex flex-col">
                        <div className="text-md text-base-content">
                          Csoport tagjai
                          {loadings.groupMembers && (
                            <span className="loading loading-spinner loading-xs ms-2"></span>
                          )}
                        </div>
                        <p className="text-sm text-base-content opacity-60">Név - neptunkód</p>
                        <ul className="list list-inside list-none pt-5">
                          {groupMembers &&
                            groupMembers.length > 0 &&
                            users &&
                            groupMembers.map((member) => {
                              if (member.groupId === group.id) {
                                const user = users.find((user) => user.id === member.userId);
                                return (
                                  <li key={user?.id} className="ms-3 my-2">
                                    {user?.fullname} - {user?.neptunCode}
                                  </li>
                                );
                              }
                              return null;
                            })}
                        </ul>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>

      {isOpen && (
        <UserModal
          isOpen={isOpen}
          onClose={() => {
            setIsOpen(false);
            setSelectedUser(null);
          }}
          user={selectedUser}
          onSave={getUsers}
        />
      )}
    </>
  );
}
