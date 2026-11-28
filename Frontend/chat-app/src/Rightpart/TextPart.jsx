
import React from "react";

function TextPart({ messages, loggedUser }) {
  return (
    <div
      className="hide-scroll p-3"
      style={{ minHeight: "calc(92vh - 8vh)" }}
    >
      {messages.map((message) => {
        const senderId =
          typeof message.sender === "object"
            ? message.sender._id
            : message.sender;

        const isSender = senderId === loggedUser?._id;

        return (
          <div
            key={message._id}
            className={`flex mb-3 ${
              isSender ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-[70%] rounded-lg p-3 break-words ${
                isSender
                  ? "bg-violet-600"
                  : "bg-slate-700"
              }`}
            >
              {message.text}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default TextPart;
