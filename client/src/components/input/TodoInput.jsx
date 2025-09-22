import React from "react";
import { FaPlus } from "react-icons/fa6";
import { useLiveQuery } from "dexie-react-hooks";

// Context
import { usePeer } from "../../providers/Peer";
import { useUser } from "../../providers/User";

// Database
import { db } from "../../database";

const TodoInput = ({ state }) => {
  // Prop Destructuring
  const { setTodos, task, setTask } = state;
  const { dataChannel, dataChannelSend, broadcast } = usePeer();
  const { roomId } = useUser();

  // Database Variables
  const { notes } = db;
  const allItems = useLiveQuery(() => notes.toArray(), []);

  const addTodoHandler = async (e) => {
    e?.preventDefault();

    // Validate if input has value
    if (!task) return;

    const newTodo = {
      id: Date.now() + Math.random(),
      name: task,
      completed: false,
    };

    setTodos((prevState) => [...prevState, newTodo]);
    await notes.add({ name: task, completed: false, roomId });

    // Broadcast over data channel if ready
    broadcast({ type: "ADD_TODO", newTodo });

    setTask("");
  };

  return (
    <form className="my-3 flex justify-between space-x-8 mb-10">
      <input
        type="text"
        placeholder="Enter your note"
        className="flex-9 border-b border-gray-300 px-2 py-4 text-xl text-gray-500 focus:outline-none"
        value={task}
        onChange={(e) => setTask(e?.target?.value)}
      />
      <button
        className="flex-1 bg-gray-300 rounded-2xl flex items-center justify-center hover:cursor-pointer hover:bg-gray-400"
        disabled={!task}
        style={{
          opacity: !task ? 0.4 : 1,
          cursor: !task ? "not-allowed" : "pointer",
        }}
        onClick={addTodoHandler}
      >
        <FaPlus className="text-2xl" />
      </button>
    </form>
  );
};

export default TodoInput;
