import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";

// Context
import { useSocket } from "../providers/Socket";
import { useUser } from "../providers/User";

// Database
import { db } from "../database";

const RoomSection = () => {
  const { socket } = useSocket();
  const { myEmail, setMyEmail, roomId, setRoomId } = useUser();

  // Constants
  const navigate = useNavigate();

  // DataBase Variables
  const { rooms } = db;

  // Mounting & Updating
  useEffect(() => {
    socket.on("joined-room", handleRoomJoined);

    return () => {
      socket.off("joined-room", handleRoomJoined);
    };
  }, [socket]);

  const handleRoomJoined = ({ roomId }) => {
    console.log(`User has joined the room -> ${roomId}`);

    navigate(`/todos/${roomId}`);
  };

  const joinRoomHandler = async (e) => {
    e?.preventDefault();

    // Validations
    if (!myEmail || !roomId) return;

    await rooms.add({ name: roomId });
    // Joining a room
    socket.emit("join-room", { emailId: myEmail, roomId });
  };

  return (
    <form className="flex h-[16vh] w-[80%] space-x-5 mb-20 border border-gray-300 rounded-xl px-6 py-10 mt-30">
      <input
        type="email"
        value={myEmail}
        onChange={(e) => setMyEmail(e?.target?.value)}
        className="flex-4 border-b border-gray-300 px-1 py-2 text-gray-500 focus:outline-none"
        placeholder="Enter your email"
      />
      <input
        type="text"
        value={roomId}
        onChange={(e) => setRoomId(e?.target?.value)}
        className="flex-4 border-b border-gray-300 px-1 py-2 text-gray-500 focus:outline-none"
        placeholder="Enter your room-code"
      />
      <button
        className="flex-1 bg-gray-300 rounded-xl flex items-center justify-center hover:cursor-pointer hover:bg-gray-400 px-4 py-2 text-md"
        onClick={joinRoomHandler}
      >
        Join
      </button>
    </form>
  );
};

export default RoomSection;
