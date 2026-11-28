
import { useState, useEffect } from "react";
import UserProfile from "./UserProfile";
import TextPart from "./TextPart";
import Chatbox from "./Chatbox";
import { socket } from "../socket";

function Right({ selectedUser, loggedUser, onlineUsers }) {
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    console.log("Selected user ID:", selectedUser?._id);
    console.log("Online users in Right:", onlineUsers);
  }, [selectedUser, onlineUsers]);

  useEffect(() => {
    if (!selectedUser) {
      setMessages([]);
      return;
    }

    setMessages([]);

    const fetchMessages = async () => {
      try {
        const response = await fetch(
          `https://chatapp-mht6.onrender.com/message/${selectedUser._id}`,
          {
            credentials: "include",
          }
        );

        const data = await response.json();

        if (response.ok) {
          setMessages((prev) => {
            const combined = [...data, ...prev];

            const uniqueMessages = Array.from(
              new Map(
                combined.map((message) => [
                  message._id,
                  message,
                ])
              ).values()
            );

            return uniqueMessages.sort(
              (a, b) =>
                new Date(a.createdAt) - new Date(b.createdAt)
            );
          });
        } else {
          console.error("Failed to fetch messages:", data.error || data.message);
        }
      } catch (error) {
        console.error("Failed to fetch messages:", error);
      }
    };

    fetchMessages();

    const handleNewMessage = (newMessage) => {
      const senderId =
        typeof newMessage.sender === "object"
          ? newMessage.sender._id
          : newMessage.sender;

      if (senderId === selectedUser._id) {
        setMessages((prev) => {
          const alreadyExists = prev.some(
            (message) => message._id === newMessage._id
          );

          if (alreadyExists) return prev;

          return [...prev, newMessage];
        });
      }
    };

    socket.on("newMessage", handleNewMessage);

    return () => {
      socket.off("newMessage", handleNewMessage);
    };
  }, [selectedUser]);

  const handleMessageSent = (newMessage) => {
    setMessages((prev) => {
      const alreadyExists = prev.some(
        (message) => message._id === newMessage._id
      );

      if (alreadyExists) return prev;

      return [...prev, newMessage];
    });
  };

  const isOnline = selectedUser
    ? onlineUsers.includes(String(selectedUser._id))
    : false;

  return (
    <div className="w-[70%] h-screen bg-slate-900 text-white">
      <UserProfile
        selectedUser={selectedUser}
        isOnline={isOnline}
      />

      <div
        className="overflow-y-auto hide-scroll"
        style={{ maxHeight: "calc(92vh - 8vh)" }}
      >
        <TextPart
          messages={messages}
          loggedUser={loggedUser}
        />
      </div>

      <Chatbox
        selectedUser={selectedUser}
        onMessageSent={handleMessageSent}
      />
    </div>
  );
}

export default Right;
