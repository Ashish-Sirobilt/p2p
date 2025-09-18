import { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Pages
import Home from "./pages/Home";
import Details from "./pages/Details";

// Components
import RoomSection from "./components/RoomSection";

// Context
import { SocketProvider } from "./providers/Socket";
import { PeerProvider } from "./providers/Peer";
import { UserProvider } from "./providers/User";

function App() {
  // Component State
  const [todos, setTodos] = useState([]);

  return (
    <div className="flex justify-center h-[100vh]">
      <BrowserRouter>
        <SocketProvider>
          <UserProvider>
            <PeerProvider>
              <Routes>
                <Route path="/" element={<RoomSection />} />
                <Route
                  path="/todos/:roomId"
                  element={<Home state={{ todos, setTodos }} />}
                />
                <Route
                  path="/todos/:roomId/:id"
                  element={<Details state={{ todos }} />}
                />
              </Routes>
            </PeerProvider>
          </UserProvider>
        </SocketProvider>
      </BrowserRouter>
    </div>
  );
}

export default App;
