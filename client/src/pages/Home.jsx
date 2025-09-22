import React, { useEffect, useState } from "react";
import TodoInput from "../components/input/TodoInput";
import TodoItem from "../components/TodoItem";
import { useSocket } from "../providers/Socket";
import { usePeer } from "../providers/Peer";
import { useUser } from "../providers/User";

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
  const { setRemoteEmail, todos, setTodos } = useUser();

  // 🔹 Handle incoming messages
  useEffect(() => {
    console.log("Check on channel data - ", channelData)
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
  }, [socket, createOffer, createAnswer, setRemoteAnswer, addIceCandidate, setRemoteEmail]);

  // // ✅ Broadcast todos when changed
  // useEffect(() => {
  //   broadcast({ type: "SYNC_TODOS", todos });
  // }, [todos, broadcast]);

  return (
    <div className="w-[70%] items-center py-5 px-4 mt-10">
      <span className="text-3xl text-gray-600 font-bold">Your Doctor Notes</span>
      <TodoInput state={{ setTodos, task, setTask }} />

      {todos?.length > 0 &&
        todos.map((todo) => (
          <TodoItem key={todo?.id} state={{ todo, todos, setTodos, setTask }} />
        ))}
    </div>
  );
};

export default Home;


// import React, { useEffect, useState, useCallback } from "react";
// // Components
// import TodoInput from "../components/input/TodoInput";
// import TodoItem from "../components/TodoItem";
// // Context
// import { useSocket } from "../providers/Socket";
// import { usePeer } from "../providers/Peer";
// import { useUser } from "../providers/User";
// const Home = ({ state }) => {
//   // Prop Destructuring
//   const { todos, setTodos } = state;
//   const [task, setTask] = useState("");
//   // Context variables
//   const { socket } = useSocket();
//   const {
//     dataChannel,
//     createOffer,
//     createAnswer,
//     setRemoteAns,
//     createDataChannel,
//   } = usePeer();
//   const { setRemoteEmail } = useUser();
//   const handleNewUserJoined = useCallback(
//     async (data) => {
//       try {
//         const { emailId } = data;
//         console.log("The New user in the room - ", emailId);
//         setRemoteEmail(emailId); // ✅ set remote user
//         // Caller creates DataChannel before offer
//         createDataChannel();
//         const offer = await createOffer();
//         socket.emit("call-user", { emailId, offer });
//       } catch (err) {
//         console.log("Some issue in new-user-joining (Home.jsx) - ", err);
//       }
//     },
//     [createDataChannel, createOffer, socket]
//   );
//   const handleIncomingCall = useCallback(
//     async (data) => {
//       try {
//         const { from, offer } = data;
//         console.log(
//           "Incoming call from user -> ${from} and the offer is -> ",
//           offer
//         );
//         setRemoteEmail(from);
//         // ✅ set remote user
//         const ans = await createAnswer(offer);
//         // Accepting the incoming-call and returing the answer
//         socket.emit("call-accepted", { emailId: from, ans });
//       } catch (err) {
//         console.log("Some issue in incoming call (Home.jsx) - ", err);
//       }
//     },
//     [createAnswer, socket]
//   );
//   const handleCallAccepted = useCallback(
//     async (data) => {
//       try {
//         const { ans } = data;
//         console.log("The call got accepted - ", ans);
//         await setRemoteAns(ans);
//       } catch (err) {
//         console.log("Some issue while call accepting (Home.jsx) - ", err);
//       }
//     },
//     [setRemoteAns]
//   );
//   // Example: Send sync when todos change
//   // useEffect(() => { // console.log("Check on the secder DC - ", dataChannel) // if (dataChannel && dataChannel.readyState === "open") { // dataChannel.send(JSON.stringify({ type: "sync", todos })); // } // }, [todos, dataChannel]);
//   // Example: Receive sync
//   useEffect(() => {
//     console.log("Check on the receiver DC - ", dataChannel);
//     if (!dataChannel) return;
//     dataChannel.onmessage = (event) => {
//       const msg = JSON.parse(event.data);
//       // if (msg.type === "sync") { // console.log("📩 Sync received:", msg); // setTodos(msg.todos); // } console.log("📩 Sync received:", msg); // if (msg.type === "ADD_TODO") { // setTodos((prev) => [...prev, msg.todo]); // } else if (msg.type === "SYNC_TODOS") { // setTodos(msg.todos); // }
//       switch (msg.type) {
//         case "ADD_TODO":
//           setTodos((prev) => [...prev, msg.todo]);
//           break;
//         case "SYNC_TODOS":
//           setTodos(msg.todos);
//           break;
//         case "DELETE_TODO":
//           setTodos(msg.todo);
//           break;
//         default:
//           break;
//       }
//     };
//   }, [dataChannel, setTodos]);
//   // Mounting & Updating Phase
//   useEffect(() => {
//     socket.on("user-joined", handleNewUserJoined);
//     socket.on("incoming-call", handleIncomingCall);
//     socket.on("call-accepted", handleCallAccepted);
//     return () => {
//       socket.off("user-joined", handleNewUserJoined);
//       socket.off("incoming-call", handleIncomingCall);
//       socket.off("call-accepted", handleCallAccepted);
//     };
//   }, [handleCallAccepted, handleIncomingCall, handleNewUserJoined, socket]);
//   return (
//     <div className="w-[70%] items-center py-5 px-4 mt-10">
//       {" "}
//       <span className="text-3xl text-gray-600 font-bold">
//         Your Doctor Notes
//       </span>{" "}
//       <TodoInput state={{ setTodos, task, setTask }} />{" "}
//       {todos?.length &&
//         todos?.map((todo) => (
//           <TodoItem key={todo?.id} state={{ todo, todos, setTodos, setTask }} />
//         ))}{" "}
//     </div>
//   );
// };
// export default Home;
