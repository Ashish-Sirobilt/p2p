import React from "react";
import { IoTrashOutline } from "react-icons/io5";
import { SlPencil } from "react-icons/sl";

// Context
import { usePeer } from "../providers/Peer";

const TodoItem = ({ state }) => {
  // Prop Destructuring
  const { todo, todos, setTodos, setTask } = state;

  // Context Variables
  const { dataChannelSend } = usePeer()

  const completeTaskHandler = () => {
    const updatedState = [];
    todos?.forEach((item) => {
      if (item?.id === todo?.id) {
        updatedState.push({ ...item, completed: !item?.completed });
      } else {
        updatedState.push(item);
      }
    });
    setTodos(updatedState);
  };

  const editTaskHandler = () => {
    setTask(todo?.name);
    setTodos(todos?.filter((item) => item?.id !== todo?.id));
  };

  const deleteTaskHandler = () => {
    if (confirm(`Proceed deleting ${todo?.name} ?`)) {
      // const foundTodo = todos?.find((item) => item?.id === todo?.id)
      const fetchedTodo = todos?.filter((item) => item?.id !== todo?.id)
      setTodos(fetchedTodo);
      dataChannelSend("DELETE_TODO", fetchedTodo)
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
        <span style={{textDecoration: todo?.completed ? 'line-through' : 'none'}}>{todo?.name}</span>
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
