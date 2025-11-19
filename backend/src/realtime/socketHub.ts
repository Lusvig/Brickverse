import { Server } from "socket.io";
import { legoColors } from "../data/colors";
import { BuildVault } from "../services/BuildVault";
import { PartCatalog } from "../services/PartCatalog";
import { ChatMessage, PlayerState } from "../types";

const nicknameFragments = [
  "Hyper",
  "Neo",
  "Vector",
  "Flux",
  "Nova",
  "Prism",
  "Chrome",
  "Pulse",
  "Aero",
  "Ghost",
];

function randomNickname(index: number) {
  const prefix = nicknameFragments[index % nicknameFragments.length];
  return `${prefix}-${(100 + index).toString(16).toUpperCase()}`;
}

export function registerSocketHub(io: Server, buildVault: BuildVault, catalog: PartCatalog) {
  const players = new Map<string, PlayerState>();

  io.on("connection", (socket) => {
    const color = legoColors[Math.floor(Math.random() * legoColors.length)];
    const glowColor = legoColors.filter((c) => c.finish === "glow")[0] ?? color;
    const playerState: PlayerState = {
      id: socket.id,
      nickname: randomNickname(players.size),
      colorId: color.id,
      glowColor: glowColor.hex,
      position: [0, 2, 0],
      rotation: [0, 0, 0],
      velocity: [0, 0, 0],
      trailHue: Math.floor(Math.random() * 360),
      lastUpdate: Date.now(),
    };

    players.set(socket.id, playerState);

    socket.emit("scene:init", {
      self: playerState,
      players: Array.from(players.values()).filter((p) => p.id !== socket.id),
      chats: buildVault.recentChats(),
      catalog: catalog.stats(),
    });

    socket.broadcast.emit("player:join", playerState);

    socket.on("player:update", (payload: Partial<PlayerState>) => {
      const base = players.get(socket.id);
      if (!base) return;
      const next: PlayerState = {
        ...base,
        ...payload,
        id: socket.id,
        lastUpdate: Date.now(),
      };
      players.set(socket.id, next);
      socket.broadcast.emit("player:update", next);
    });

    socket.on("brick:spawn", (payload) => {
      socket.broadcast.emit("brick:spawn", payload);
    });

    socket.on("chat:message", (payload: { text: string; position: [number, number, number] }) => {
      const trimmed = payload.text?.slice(0, 280)?.trim();
      if (!trimmed) return;
      const chat: ChatMessage = {
        id: `${socket.id}-${Date.now()}`,
        author: players.get(socket.id)?.nickname ?? "Unknown",
        colorId: players.get(socket.id)?.colorId ?? "001",
        text: trimmed,
        position: payload.position,
        createdAt: Date.now(),
      };
      buildVault.rememberChat(chat);
      io.emit("chat:message", chat);
    });

    socket.on("disconnect", () => {
      players.delete(socket.id);
      socket.broadcast.emit("player:leave", socket.id);
    });
  });
}
