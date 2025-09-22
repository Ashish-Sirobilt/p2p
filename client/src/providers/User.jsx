import React, { useState, useEffect } from "react";
import { useLiveQuery } from "dexie-react-hooks";

// Database
import { db } from "../database";

const UserContext = React.createContext(null);

// eslint-disable-next-line react-refresh/only-export-components
export const useUser = () => React.useContext(UserContext);

export const UserProvider = (props) => {
  const [myEmail, setMyEmail] = useState(""); // who I am
  const [remoteEmail, setRemoteEmail] = useState(""); // who I'm connected to
  const [roomId, setRoomId] = useState("");
  const [todos, setTodos] = useState([]);

  // Database Variables
  const { notes } = db;
  const allNotes = useLiveQuery(() => notes.toArray(), []);

  // Mounting & Updating
  useEffect(() => {
    console.log("Check on the allnotes here ===>> ", allNotes);
    setTodos(allNotes || []);
  }, [allNotes]);

  return (
    <UserContext.Provider
      value={{
        myEmail,
        setMyEmail,
        remoteEmail,
        setRemoteEmail,
        todos,
        setTodos,
        roomId,
        setRoomId,
      }}
    >
      {props.children}
    </UserContext.Provider>
  );
};
