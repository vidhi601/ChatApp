
import { useState, useEffect } from "react";
import UserProfile from "./UserProfile";
import TextPart from "./TextPart";
import Chatbox from "./Chatbox";
import { socket } from "../socket";

function Right({ selectedUser, loggedUser, onlineUsers }) {
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    if (!selectedUser) {
      setMessages([]);
      return;
    }

    let isActive = true;

    setMessages([]);

    const handleNewMessage = (newMessage) => {
      const senderId =
        typeof newMessage.sender === "object"
          ? newMessage.sender?._id
          : newMessage.sender;

      const receiverId =
        typeof newMessage.receiver === "object"
          ? newMessage.receiver?._id
          : newMessage.receiver;

      const currentUserId = String(selectedUser._id);
      const isRelevantMessage =
        String(senderId) === currentUserId ||
        String(receiverId) === currentUserId;

      if (!isRelevantMessage) return;

      setMessages((prev) => {
        const alreadyExists = prev.some(
          (message) => String(message._id) === String(newMessage._id)
        );

        if (alreadyExists) return prev;

        return [...prev, newMessage].sort(
          (a, b) =>
            new Date(a.createdAt).getTime() -
            new Date(b.createdAt).getTime()
        );
      });
    };

    socket.on("newMessage", handleNewMessage);

    const fetchMessages = async () => {
      try {
        const response = await fetch(
          `https://chatapp-mht6.onrender.com/message/${selectedUser._id}`,
          {
            credentials: "include",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch messages");
        }

        if (isActive) {
          setMessages((prev) => {
            const combinedMessages = [...data, ...prev];

            const uniqueMessages = Array.from(
              new Map(
                combinedMessages.map((message) => [
                  String(message._id),
                  message,
                ])
              ).values()
            );

            return uniqueMessages.sort(
              (a, b) =>
                new Date(a.createdAt).getTime() -
                new Date(b.createdAt).getTime()
            );
          });
        }
      } catch (error) {
        console.error("Failed to fetch messages:", error);
      }
    };

    fetchMessages();

    return () => {
      isActive = false;
      socket.off("newMessage", handleNewMessage);
    };
  }, [selectedUser]);

  const handleMessageSent = (newMessage) => {
    setMessages((prev) => {
      const alreadyExists = prev.some(
        (message) => String(message._id) === String(newMessage._id)
      );

      if (alreadyExists) return prev;

      return [...prev, newMessage].sort(
        (a, b) =>
          new Date(a.createdAt).getTime() -
          new Date(b.createdAt).getTime()
      );
    });
  };

  const isOnline = selectedUser
    ? onlineUsers.some(
        (id) => String(id) === String(selectedUser._id)
      )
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
