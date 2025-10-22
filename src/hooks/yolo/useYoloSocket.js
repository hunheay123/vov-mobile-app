import { useState, useEffect, useRef } from "react";
import io from "socket.io-client";

export default function useYoloSocket(serverUrl) {
  const socketRef = useRef(null);
  const [detections, setDetections] = useState([]);
  const [classNames, setClassNames] = useState([]);

  useEffect(() => {
    const sock = io(serverUrl, {
      transports: ["websocket"],
      reconnection: true,
    });
    socketRef.current = sock;

    sock.on("connect", () => console.log("✅ Socket connected"));
    sock.on("disconnect", () => console.log("❌ Socket disconnected"));
    sock.on("detection", (data) => setDetections(data || []));
    sock.on("class_names", (payload) => {
      const arr = payload?.classes || [];
      setClassNames(arr.map(String));
    });

    return () => sock.disconnect();
  }, [serverUrl]);

  const sendFrame = (imgData, width, height) => {
    socketRef.current?.emit("image", { image: imgData, width, height });
  };

  return { detections, classNames, sendFrame };
}
