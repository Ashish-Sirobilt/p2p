import React, { useState, useContext, useCallback } from "react";
import { useSocket } from "./Socket";
import { useUser } from "./User";

const PeerContext = React.createContext(null);
// eslint-disable-next-line react-refresh/only-export-components
export const usePeer = () => useContext(PeerContext);

export const PeerProvider = ({ children }) => {
  const { socket } = useSocket();
  const { myEmail, todos, setTodos } = useUser();
  const [peers, setPeers] = useState({}); // { emailId: { peer, dataChannel } }

  const handleDataChannelSyncing = (dataChannel) => {
    switch (dataChannel?.type) {
      case "SYNC_TODOS":
        // setTodos((prevState) => [...prevState, ...dataChannel.todos]);
        break;
      case "ADD_TODO":
        setTodos((prevState) => [...prevState, dataChannel.newTodo]);
        break;
      default:
        break;
    }
  };

  // ✅ Create PeerConnection for a new user
  const createPeerConnection = useCallback(
    (remoteEmail) => {
      if (peers[remoteEmail]?.peer) return peers[remoteEmail].peer;

      const peer = new RTCPeerConnection({
        iceServers: [{ urls: ["stun:stun.l.google.com:19302"] }],
      });

      // Send ICE candidates to remote
      peer.onicecandidate = (event) => {
        if (event.candidate) {
          socket.emit("ice-candidate", {
            to: remoteEmail,
            candidate: event.candidate,
            from: myEmail,
          });
        }
      };

      // When receiving DataChannel
      peer.ondatachannel = (event) => {
        const channel = event.channel;
        console.log(
          `📥 On-Data-Channel DataChannel received from ${remoteEmail}`
        );
        channel.onopen = () => {
          console.log(
            `✅ On-Data-Channel DataChannel open (receiver) with ${remoteEmail}`
          );
          // 🔹 Immediately sync todos to new peer
          channel.send(JSON.stringify({ type: "SYNC_TODOS", todos }));
        };
        channel.onmessage = (e) => {
          const dataChannel = JSON.parse(e?.data);
          console.log(
            `📩 On-DataChannel Message from ${remoteEmail}:`,
            dataChannel
          );
          console.log("MY EMAIL IS - ", myEmail);
          handleDataChannelSyncing(dataChannel);
        };

        setPeers((prev) => ({
          ...prev,
          [remoteEmail]: { ...prev[remoteEmail], dataChannel: channel },
        }));
      };

      // Save peer in state
      setPeers((prev) => ({ ...prev, [remoteEmail]: { peer } }));
      return peer;
    },
    [peers, socket, myEmail]
  );

  // ✅ Create Offer
  const createOffer = async (remoteEmail) => {
    const peer = createPeerConnection(remoteEmail);
    const channel = peer.createDataChannel("notes");

    channel.onopen = () => {
      console.log(`✅ On-Create-Offer DataChannel open with ${remoteEmail}`);
      channel.send(JSON.stringify({ type: "SYNC_TODOS", todos }));
    };
    channel.onmessage = (e) => {
      const dataChannel = JSON.parse(e?.data);
      console.log(
        `📩 On-Create-Offer Message from ${remoteEmail}:`,
        JSON.parse(e.data)
      );
      handleDataChannelSyncing(dataChannel);
    };

    setPeers((prev) => ({
      ...prev,
      [remoteEmail]: { ...prev[remoteEmail], dataChannel: channel },
    }));

    const offer = await peer.createOffer();
    await peer.setLocalDescription(offer);
    return offer;
  };

  // ✅ Create Answer
  const createAnswer = async (remoteEmail, offer) => {
    const peer = createPeerConnection(remoteEmail);
    await peer.setRemoteDescription(offer);
    const answer = await peer.createAnswer();
    await peer.setLocalDescription(answer);
    return answer;
  };

  // ✅ Set Remote Answer
  const setRemoteAnswer = async (remoteEmail, answer) => {
    const { peer } = peers[remoteEmail] || {};
    if (peer) {
      await peer.setRemoteDescription(answer);
    }
  };

  // ✅ Add ICE Candidate
  const addIceCandidate = async (remoteEmail, candidate) => {
    const { peer } = peers[remoteEmail] || {};
    if (peer) {
      try {
        await peer.addIceCandidate(new RTCIceCandidate(candidate));
        console.log(`✅ Added ICE candidate for ${remoteEmail}`);
      } catch (err) {
        console.error("⚠️ Error adding ICE candidate:", err);
      }
    }
  };

  // ✅ Broadcast a message to all peers
  const broadcast = (msg) => {
    Object.entries(peers).forEach(([email, { dataChannel }]) => {
      if (dataChannel?.readyState === "open") {
        dataChannel.send(JSON.stringify(msg));
        console.log(`📤 Sent to ${email}:`, msg);
      }
    });
  };

  return (
    <PeerContext.Provider
      value={{
        peers,
        createOffer,
        createAnswer,
        setRemoteAnswer,
        addIceCandidate,
        broadcast,
      }}
    >
      {children}
    </PeerContext.Provider>
  );
};

// import React, { useEffect, useState, useMemo } from "react";
// import { useSocket } from "./Socket";
// import { useUser } from "./User";
// const PeerContext = React.createContext(null);
// // Custom Hook
// // // eslint-disable-next-line react-refresh/only-export-components
// export const usePeer = () => React.useContext(PeerContext);

// export const PeerProvider = (props) => {
//   // State Variables
//   const [dataChannel, setDataChannel] = useState(null);
//   const { socket } = useSocket();
//   const { myEmail, remoteEmail } = useUser();
//   const peer = useMemo(
//     () =>
//       new RTCPeerConnection({
//         iceServers: [
//           {
//             urls: [
//               "stun:stun.l.google.com:19302",
//               "stun:global.stun.twilio.com:3478",
//             ],
//           },
//         ],
//       }),
//     []
//   );
//   // 🔹 ICE Candidate handling
//   useEffect(() => {
//     // When local ICE candidate is found, send it to remote peer
//     peer.onicecandidate = (event) => {
//       if (event.candidate) {
//         socket.emit("ice-candidate", {
//           candidate: event.candidate,
//           emailId: remoteEmail,
//           // keep track of who you’re talking to
//         });
//       }
//     };
//     // When connection state changes (optional debug)
//     peer.onconnectionstatechange = () => {
//       console.log("📡 Connection state:", peer.connectionState);
//     };
//     // When a remote data channel is created (answerer side)
//     peer.ondatachannel = (event) => {
//       const channel = event.channel;
//       console.log("📩 Remote DataChannel received:", channel.label);
//       channel.onopen = () => console.log("✅ DataChannel open (receiver)");
//       channel.onmessage = (event) =>
//         console.log("📥 Message (receiver):", event.data);
//       channel.onclose = () => console.log("❌ DataChannel closed (receiver)");
//       setDataChannel(channel);
//     };
//     // Listen for ICE candidates from remote peer
//     socket.on("ice-candidate", async (candidate) => {
//       try {
//         await peer.addIceCandidate(new RTCIceCandidate(candidate));
//         console.log("✅ Remote ICE candidate added");
//       } catch (err) {
//         console.error("⚠️ Error adding received ICE candidate:", err);
//       }
//     });
//     return () => {
//       socket.off("ice-candidate");
//     };
//   }, [peer, remoteEmail, socket]);
//   // 🔹 Caller: create DataChannel before offer
//   const createDataChannel = () => {
//     const channel = peer.createDataChannel("notes-channel");
//     channel.onopen = () => {
//       console.log("✅ DataChannel open");
//     };
//     channel.onmessage = (event) => {
//       console.log("📩 Received:", event.data);
//     };
//     channel.onclose = () => {
//       console.log("❌ DataChannel closed");
//     };
//     setDataChannel(channel);
//     return channel;
//   };
//   // 🔹 Receiver: listen for DataChannel
//   useEffect(() => {
//     peer.ondatachannel = (event) => {
//       const channel = event.channel;
//       channel.onopen = () => {
//         console.log("✅ DataChannel open (receiver)");
//       };
//       channel.onmessage = (event) => {
//         console.log("📩 Received (receiver):", event.data);
//       };
//       channel.onclose = () => {
//         console.log("❌ DataChannel closed (receiver)");
//       };
//       setDataChannel(channel);
//     };
//   }, [peer]);
//   const createOffer = async () => {
//     try {
//       const offer = await peer.createOffer();
//       await peer.setLocalDescription(offer);
//       return offer;
//     } catch (err) {
//       console.log("Some issue while creating offer (Peer.jsx) - ", err);
//     }
//   };
//   const createAnswer = async (offer) => {
//     try {
//       await peer.setRemoteDescription(offer);
//       const answer = await peer.createAnswer();
//       await peer.setLocalDescription(answer);
//       return answer;
//     } catch (err) {
//       console.log("Some issue while creating an answer (Peer.jsx) - ", err);
//     }
//   };
//   const setRemoteAns = async (ans) => {
//     try {
//       await peer.setRemoteDescription(ans);
//     } catch (err) {
//       console.log("Some issue while setting remote ans (Peer.jsx) - ", err);
//     }
//   };
//   const dataChannelSend = (type = "", todo = {}) => {
//     try {
//       if (dataChannel && dataChannel.readyState === "open") {
//         dataChannel.send(JSON.stringify({ type, todo }));
//       }
//     } catch (err) {
//       console.log("Some issue while sending data over data-channel - ", err);
//     }
//   };
//   return (
//     <PeerContext.Provider
//       value={{
//         peer,
//         dataChannel,
//         setDataChannel,
//         createDataChannel,
//         createOffer,
//         createAnswer,
//         setRemoteAns,
//         dataChannelSend,
//       }}
//     >
//       {" "}
//       {props.children}{" "}
//     </PeerContext.Provider>
//   );
// };
