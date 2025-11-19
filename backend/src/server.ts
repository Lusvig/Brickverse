import cors from "cors";
import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { z } from "zod";
import { legoColors } from "./data/colors";
import { PartCatalog } from "./services/PartCatalog";
import { ChunkAssembler } from "./services/ChunkAssembler";
import { BuildVault } from "./services/BuildVault";
import { registerSocketHub } from "./realtime/socketHub";

const paletteQuerySchema = z.object({
  offset: z.coerce.number().min(0).default(0),
  limit: z.coerce.number().min(1).max(600).default(120),
  search: z.string().optional(),
  colorId: z.string().optional(),
  category: z.string().optional(),
});

const chunkQuerySchema = z.object({
  cx: z.coerce.number(),
  cz: z.coerce.number(),
});

const brickSchema = z.object({
  id: z.string(),
  partId: z.string(),
  colorId: z.string(),
  position: z.tuple([z.number(), z.number(), z.number()]),
  rotation: z.tuple([z.number(), z.number(), z.number()]),
  velocity: z.tuple([z.number(), z.number(), z.number()]),
});

const saveBuildSchema = z.object({
  name: z.string().min(1).max(140),
  bricks: z.array(brickSchema).min(1),
});

const app = express();
app.use(cors());
app.use(express.json({ limit: "25mb" }));
app.disable("x-powered-by");

const catalog = new PartCatalog();
const assembler = new ChunkAssembler();
const buildVault = new BuildVault();

app.get("/health", (_req, res) => {
  res.json({ status: "hypercharged" });
});

app.get("/api/colors", (_req, res) => {
  res.json({ colors: legoColors });
});

app.get("/api/parts", (req, res) => {
  const parsed = paletteQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    return res.status(400).json(parsed.error);
  }

  const result = catalog.query(parsed.data);
  res.json(result);
});

app.get("/api/chunks", (req, res) => {
  const parsed = chunkQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    return res.status(400).json(parsed.error);
  }
  const chunk = assembler.getChunk(parsed.data.cx, parsed.data.cz);
  res.json(chunk);
});

app.post("/api/builds", async (req, res) => {
  const parsed = saveBuildSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json(parsed.error);
  }

  const saved = await buildVault.save(parsed.data);
  res.json(saved);
});

app.get("/api/builds/:id", async (req, res) => {
  const record = await buildVault.load(req.params.id);
  if (!record) {
    return res.status(404).json({ error: "Build not found" });
  }
  res.json(record);
});

const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

registerSocketHub(io, buildVault, catalog);

const port = Number(process.env.PORT ?? 7070);

server.listen(port, () => {
  console.log(`BRICKVERSE backend running on :${port}`);
});
