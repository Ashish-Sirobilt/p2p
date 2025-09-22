import React, { useEffect, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { useParams } from "react-router-dom";

// Components
import TodoInput from "../components/input/TodoInput";
import TodoItem from "../components/TodoItem";

// Context
import { useSocket } from "../providers/Socket";
import { usePeer } from "../providers/Peer";
import { useUser } from "../providers/User";

// Database
import { db } from "../database";

const Home = () => {
  const [task, setTask] = useState("");
  const { socket } = useSocket();
  const {
    createOffer,
    createAnswer,
    setRemoteAnswer,
    addIceCandidate,
    broadcast,
    channelData,
  } = usePeer();
  const { setRemoteEmail, todos, setTodos, setRoomId } = useUser();

  // Navigation params
  const { roomId } = useParams();

  // Database variables
  const { notes } = db;
  const allNotes = useLiveQuery(() => notes.toArray(), []);

  // Mounting
  useEffect(() => {
    if (roomId) setRoomId(roomId);
  }, []);

  // 🔹 Handle incoming messages
  useEffect(() => {
    console.log("Check on channel data - ", channelData);
  }, [channelData, setTodos]);

  // ✅ When a new user joins
  useEffect(() => {
    socket.on("user-joined", async ({ emailId }) => {
      console.log("👤 New user joined:", emailId);
      setRemoteEmail(emailId);

      const offer = await createOffer(emailId);
      socket.emit("call-user", { to: emailId, offer });
    });

    // ✅ Handle incoming call
    socket.on("incoming-call", async ({ from, offer }) => {
      console.log("📞 Incoming call from:", from);
      setRemoteEmail(from);

      const answer = await createAnswer(from, offer);
      socket.emit("call-accepted", { to: from, ans: answer });
    });

    // ✅ Call got accepted
    socket.on("call-accepted", async ({ from, ans }) => {
      console.log("✅ Call accepted by:", from);
      await setRemoteAnswer(from, ans);
    });

    // ✅ Incoming ICE candidates
    socket.on("ice-candidate", async ({ from, candidate }) => {
      await addIceCandidate(from, candidate);
    });

    return () => {
      socket.off("user-joined");
      socket.off("incoming-call");
      socket.off("call-accepted");
      socket.off("ice-candidate");
    };
  }, [
    socket,
    createOffer,
    createAnswer,
    setRemoteAnswer,
    addIceCandidate,
    setRemoteEmail,
  ]);

  // // ✅ Broadcast todos when changed
  // useEffect(() => {
  //   broadcast({ type: "SYNC_TODOS", todos });
  // }, [todos, broadcast]);

  return (
    <div className="w-[70%] items-center py-5 px-4 mt-10">
      <span className="text-3xl text-gray-600 font-bold">
        Your Doctor Notes
      </span>
      <TodoInput state={{ setTodos, task, setTask }} />

      {todos?.length > 0 &&
        todos.map(
          (todo) =>
            todo?.roomId === roomId && (
              <TodoItem
                key={todo?.id}
                state={{ todo, todos, setTodos, setTask }}
              />
            )
        )}
    </div>
  );
};

export default Home;
