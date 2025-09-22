import React from "react";
import { IoTrashOutline } from "react-icons/io5";
import { SlPencil } from "react-icons/sl";
import { useLiveQuery } from "dexie-react-hooks";

// Context
import { usePeer } from "../providers/Peer";

// Database
import { db } from "../database";

const TodoItem = ({ state }) => {
  // Prop Destructuring
  const { todo, todos, setTodos, setTask } = state;

  // Context Variables
  const { dataChannelSend } = usePeer();

  // Database Variables
  const { notes } = db;
  const allNotes = useLiveQuery(() => notes.toArray(), []);

  const completeTaskHandler = async() => {
    await notes.update(todo?.id, {completed: !todo?.completed})
    setTodos(allNotes);
  };

  const editTaskHandler = async() => {
    setTask(todo?.name);
    await notes.delete(todo?.id);
    setTodos(todos?.filter((item) => item?.id !== todo?.id));
  };

  const deleteTaskHandler = async () => {
    if (confirm(`Proceed deleting ${todo?.name} ?`)) {
      await notes.delete(todo?.id);
      setTodos(allNotes);
      dataChannelSend("DELETE_TODO", allNotes);
    }
  };

  return (
    <section className="border-gray-200 border rounded-lg flex items-center justify-between px-6 py-4 my-3">
      <div className="flex space-x-3">
        <input
          type="checkbox"
          checked={todo?.completed}
          className="w-[18px] accent-gray-800"
          onChange={completeTaskHandler}
        />
        <span
          style={{ textDecoration: todo?.completed ? "line-through" : "none" }}
        >
          {todo?.name}
        </span>
      </div>
      <div className="flex items-center justify-between">
        <button
          className="text-lg hover:bg-gray-200 cursor-pointer p-2 rounded-lg"
          onClick={editTaskHandler}
        >
          <SlPencil />
        </button>
        <button
          className="text-xl hover:bg-gray-200 cursor-pointer p-2 rounded-lg"
          onClick={deleteTaskHandler}
        >
          <IoTrashOutline />
        </button>
      </div>
    </section>
  );
};

export default TodoItem;
