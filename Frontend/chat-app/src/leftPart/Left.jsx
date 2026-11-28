
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Search from "./Search";
import User from "./User";
import Logout from "./Logout";

function Left({ onSelectUser, setLoggedUser }) {
  const [loggedUser, setLocalLoggedUser] = useState(null);
  const [search, setSearch] = useState("");
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch(
          "https://chatapp-mht6.onrender.com/user/profile",
          {
            method: "GET",
            credentials: "include",
          }
        );

        const data = await response.json();

        if (response.ok) {
          setLocalLoggedUser(data.user);
        }
      } catch (error) {
        console.log("Failed to fetch profile:", error);
      }
    };

    fetchProfile();
  }, []);

  const handleLogout = async () => {
    if (isLoggingOut) return;

    try {
      setIsLoggingOut(true);

      const response = await fetch(
        "https://chatapp-mht6.onrender.com/user/logout",
        {
          method: "POST",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Logout failed");
      }

      setLoggedUser(null);
      onSelectUser(null);

      navigate("/", { replace: true });

    } catch (error) {
      console.error("Logout failed:", error);
      alert("Logout failed. Please try again.");
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="flex flex-col w-[30%] h-screen bg-black text-white">
      {loggedUser && (
        <div className="flex items-center gap-3 p-4 border-b border-gray-700">
          <div className="avatar">
            <div className="w-12 h-12 rounded-full">
              <img
                src="https://img.daisyui.com/images/profile/demo/spiderperson@192.webp"
                alt="Profile"
              />
            </div>
          </div>

          <div>
            <h2 className="font-bold">{loggedUser.fullname}</h2>
            <p className="text-sm text-green-400">Logged in</p>
          </div>
        </div>
      )}

      <Search onSearchChange={setSearch} />

      <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
        <User search={search} onSelectUser={onSelectUser} />
      </div>

      <button
        type="button"
        onClick={handleLogout}
        disabled={isLoggingOut}
        className="mt-auto p-3 shrink-0 cursor-pointer disabled:opacity-50"
      >
        <Logout />
      </button>
    </div>
  );
}

export default Left;
