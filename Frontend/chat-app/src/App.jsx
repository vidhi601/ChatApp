
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
} from "react-router-dom";

import { useState, useEffect } from "react";

import Left from "./leftPart/Left";
import Right from "./Rightpart/Right";
import Signup from "./Signup/Signup";
import Login from "./Login/Login";
import { socket } from "./socket";

function AppContent() {
  const [selectedUser, setSelectedUser] = useState(null);
  const [loggedUser, setLoggedUser] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    const checkSession = async () => {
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
          setLoggedUser(data.user);
        } else {
          setLoggedUser(null);
        }
      } catch (error) {
        console.error("Session check failed:", error);
        setLoggedUser(null);
      } finally {
        await new Promise((resolve) => setTimeout(resolve, 2000));
        setIsCheckingAuth(false);
      }
    };

    checkSession();
  }, []);

  useEffect(() => {
    if (!loggedUser) {
      setOnlineUsers([]);
      return;
    }

    const handleConnect = () => {
      console.log("Socket connected:", socket.id);
    };

    const handleConnectError = (error) => {
      console.log("Socket connection error:", error.message);
    };

    const handleOnlineUsers = (users) => {
      setOnlineUsers(users);
    };

    socket.on("connect", handleConnect);
    socket.on("connect_error", handleConnectError);
    socket.on("onlineUsers", handleOnlineUsers);

    socket.connect();

    return () => {
      socket.off("connect", handleConnect);
      socket.off("connect_error", handleConnectError);
      socket.off("onlineUsers", handleOnlineUsers);
      socket.disconnect();
    };
  }, [loggedUser]);

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 text-white">
        <h1 className="text-5xl font-bold text-violet-400">
          Baatchit
        </h1>
        <p className="mt-3 text-slate-400">Connecting people...</p>
        <div className="mt-6 w-10 h-10 border-4 border-violet-400 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/"
        element={
          loggedUser ? (
            <div className="flex h-screen overflow-hidden">
              <Left
                onSelectUser={setSelectedUser}
                setLoggedUser={setLoggedUser}
              />
              <Right
                selectedUser={selectedUser}
                loggedUser={loggedUser}
                onlineUsers={onlineUsers}
              />
            </div>
          ) : (
            <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 text-white">
              <h1 className="text-5xl font-bold text-violet-400">
                Baatchit
              </h1>
              <p className="mt-4 text-slate-300">
                Connect. Chat. Stay Connected.
              </p>
              <div className="flex gap-4 mt-8">
                <Link
                  to="/login"
                  className="px-8 py-3 rounded-lg bg-violet-600 hover:bg-violet-700"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="px-8 py-3 rounded-lg border border-violet-400 hover:bg-violet-500"
                >
                  Signup
                </Link>
              </div>
            </div>
          )
        }
      />

      <Route
        path="/login"
        element={
          loggedUser ? (
            <Navigate to="/" replace />
          ) : (
            <Login setLoggedUser={setLoggedUser} />
          )
        }
      />

      <Route
        path="/signup"
        element={
          loggedUser ? (
            <Navigate to="/" replace />
          ) : (
            <Signup setLoggedUser={setLoggedUser} />
          )
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
