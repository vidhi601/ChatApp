
import { useState, useEffect } from "react";
import UserProfile from "./UserProfile";
import TextPart from "./TextPart";
import Chatbox from "./Chatbox";
import { socket } from "../socket";

function Right({ selectedUser, loggedUser, onlineUsers }) {
  const [messages, setMessages] = useState([]);

  // Check online status data
  useEffect(() => {
    console.log("Online users in Right:", onlineUsers);
    console.log("Selected user ID:", selectedUser?._id);
  }, [onlineUsers, selectedUser]);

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
          setMessages(data);
        } else {
          console.error("Failed to fetch messages:", data.message);
        }
      } catch (error) {
        console.error("Failed to fetch messages:", error);
      }
    };

    fetchMessages();

    // Receive real-time messages
    const handleNewMessage = (newMessage) => {
      console.log("NEW MESSAGE RECEIVED:", newMessage);

      const senderId =
        typeof newMessage.sender === "object"
          ? newMessage.sender._id
          : newMessage.sender;

      console.log("Sender ID:", String(senderId));
      console.log("Selected User ID:", String(selectedUser._id));

      const isMatchingUser =
        String(senderId) === String(selectedUser._id);

      console.log("IDs Match:", isMatchingUser);

      if (isMatchingUser) {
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

  // Add message sent by logged-in user
  const handleMessageSent = (newMessage) => {
    setMessages((prev) => {
      const alreadyExists = prev.some(
        (message) => message._id === newMessage._id
      );

      if (alreadyExists) return prev;

      return [...prev, newMessage];
    });
  };

  // Check selected user's online status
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
