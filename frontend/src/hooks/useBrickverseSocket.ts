import { useCallback, useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";
import { API_BASE, SOCKET_EMIT_RATE_MS } from "@/lib/constants";
import { useBrickverseStore } from "@/state/brickverseStore";
import type { ChunkBrick, PlayerState } from "@/types";

export function useBrickverseSocket() {
  const setSelf = useBrickverseStore((state) => state.setSelf);
  const upsertPlayer = useBrickverseStore((state) => state.upsertPlayer);
  const removePlayer = useBrickverseStore((state) => state.removePlayer);
  const addChat = useBrickverseStore((state) => state.addChat);
  const registerRemoteBrick = useBrickverseStore((state) => state.registerRemoteBrick);
  const socketRef = useRef<Socket | null>(null);
  const lastEmitRef = useRef(0);

  useEffect(() => {
    const socket = io(API_BASE, {
      transports: ["websocket"],
    });
    socketRef.current = socket;

    socket.on("connect", () => {
      console.info("Connected to Brickverse backend");
    });

    socket.on("scene:init", (payload) => {
      setSelf(payload.self);
      payload.players?.forEach((player: PlayerState) => upsertPlayer(player));
      payload.chats?.forEach(addChat);
    });

    socket.on("player:join", upsertPlayer);
    socket.on("player:update", upsertPlayer);
    socket.on("player:leave", removePlayer);
    socket.on("chat:message", addChat);
    socket.on("brick:spawn", registerRemoteBrick);

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [setSelf, upsertPlayer, addChat, removePlayer, registerRemoteBrick]);

  const emitPlayerState = useCallback((state: Partial<PlayerState>) => {
    const socket = socketRef.current;
    if (!socket) return;
    const now = performance.now();
    if (now - lastEmitRef.current < SOCKET_EMIT_RATE_MS) return;
    lastEmitRef.current = now;
    socket.emit("player:update", state);
  }, []);

  const emitBrick = useCallback((brick: ChunkBrick) => {
    socketRef.current?.emit("brick:spawn", brick);
  }, []);

  const emitChat = useCallback((message: { text: string; position: [number, number, number] }) => {
    socketRef.current?.emit("chat:message", message);
  }, []);

  return {
    socket: socketRef.current,
    emitPlayerState,
    emitBrick,
    emitChat,
  } as const;
}
