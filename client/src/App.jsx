import { useEffect, useRef, useState } from "react";
import Editor from "@monaco-editor/react";
import { io } from "socket.io-client";

const socket = io("https://code-practice-gtyk.onrender.com");

function App() {
  const params = new URLSearchParams(window.location.search);
  const roomId = params.get("room") || "1234";

  const [code, setCode] = useState("console.log('Hello');");
  const [output, setOutput] = useState("");
  const isRemote = useRef(false);

  useEffect(() => {
    socket.emit("join-room", roomId);
    socket.on("code-update", (newCode) => {
      isRemote.current = true;
      setCode(newCode);
    });
    return () => socket.off("code-update");
  }, [roomId]);

  const handleChange = (value) => {
    setCode(value);
    if (!isRemote.current) {
      socket.emit("code-change", { roomId, code: value });
    }
    isRemote.current = false;
  };

  const runCode = () => {
    let logs = [];
    const oldLog = console.log;
    console.log = (...args) => logs.push(args.join(" "));
    try {
      new Function(code)();
      setOutput(logs.join("\n") || "Output illa");
    } catch (err) {
      setOutput("Error: " + err.message);
    }
    console.log = oldLog;
  };

  const createRoom = () => {
    const newRoom = Math.random().toString(36).substring(2, 8);
    window.location.href = "/?room=" + newRoom;
  };

  const copyLink = () => {
    const link = window.location.origin + "/?room=" + roomId;
    navigator.clipboard.writeText(link);
    alert("Link copy aayiduchu: " + link);
  };

  return (
    <div style={{ height: "100vh", background: "#1e1e1e", color: "white", display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "10px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <b>Code Practice - Room: {roomId}</b>
        <div>
          <button onClick={createRoom} style={{ marginRight: "10px", padding: "6px 12px", cursor: "pointer" }}>
            + New Room
          </button>
          <button onClick={runCode} style={{ marginRight: "10px", padding: "6px 16px", background: "green", color: "white", border: "none", cursor: "pointer" }}>
            ▶ Run
          </button>
          <button onClick={copyLink} style={{ padding: "6px 12px", cursor: "pointer" }}>
            Copy Invite Link
          </button>
        </div>
      </div>

      <Editor height="70vh" defaultLanguage="javascript" theme="vs-dark" value={code} onChange={handleChange} />

      <div style={{ flex: 1, background: "#111", padding: "10px", borderTop: "1px solid #333" }}>
        <b>Output:</b>
        <pre style={{ marginTop: "8px", whiteSpace: "pre-wrap" }}>{output}</pre>
      </div>
    </div>
  );
}

export default App;