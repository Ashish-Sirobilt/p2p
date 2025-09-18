import React, { useState } from "react";

const UserContext = React.createContext(null);

// eslint-disable-next-line react-refresh/only-export-components
export const useUser = () => React.useContext(UserContext);

export const UserProvider = (props) => {
  const [myEmail, setMyEmail] = useState("");        // who I am
  const [remoteEmail, setRemoteEmail] = useState(""); // who I'm connected to

  return (
    <UserContext.Provider
      value={{ myEmail, setMyEmail, remoteEmail, setRemoteEmail }}
    >
      {props.children}
    </UserContext.Provider>
  );
};