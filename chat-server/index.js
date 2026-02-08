 import "dotenv/config";
 import express from "express";
 import cors from "cors";
 import mongoose from "mongoose";
 import bcrypt from "bcryptjs";
 import jwt from "jsonwebtoken";
 import { createServer } from "http";
 import { Server } from "socket.io";
 
 const app = express();
 const ORIGINS = process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(",") : ["http://localhost:3000"];
 app.use(cors({ origin: ORIGINS, credentials: true }));
 app.use(express.json());
 
 const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/chatapp";
 const JWT_SECRET = process.env.JWT_SECRET || "devsecret";
 const PORT = process.env.PORT || 4000;
 
 const userSchema = new mongoose.Schema(
   {
     name: { type: String, required: true },
     email: { type: String, required: true, unique: true },
     password: { type: String, required: true }
   },
   { timestamps: true }
 );
 
 const messageSchema = new mongoose.Schema(
   {
     roomId: { type: String, required: true },
     userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
     text: { type: String, required: true }
   },
   { timestamps: true }
 );
 
 const User = mongoose.model("User", userSchema);
 const Message = mongoose.model("Message", messageSchema);
 
function authMiddleware(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Unauthorized" });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.userId = payload.uid;
    console.log("auth ok uid:", req.userId);
    next();
  } catch {
    return res.status(401).json({ error: "Unauthorized" });
  }
}

function dmRoomId(a, b) {
  return [String(a), String(b)].sort().join(":");
}

 app.post("/api/auth/register", async (req, res) => {
   try {
     const { name, email, password } = req.body;
     if (!name || !email || !password) return res.status(400).json({ error: "Missing fields" });
     const exists = await User.findOne({ email });
     if (exists) return res.status(409).json({ error: "Email already used" });
     const hash = await bcrypt.hash(password, 10);
     const user = await User.create({ name, email, password: hash });
     const token = jwt.sign({ uid: user._id }, JWT_SECRET, { expiresIn: "7d" });
     return res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
   } catch (e) {
     return res.status(500).json({ error: "Server error" });
   }
 });
 
 app.post("/api/auth/login", async (req, res) => {
   try {
     const { email, password } = req.body;
     if (!email || !password) return res.status(400).json({ error: "Missing fields" });
     const user = await User.findOne({ email });
     if (!user) return res.status(401).json({ error: "Invalid credentials" });
     const ok = await bcrypt.compare(password, user.password);
     if (!ok) return res.status(401).json({ error: "Invalid credentials" });
     const token = jwt.sign({ uid: user._id }, JWT_SECRET, { expiresIn: "7d" });
     return res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
   } catch (e) {
     return res.status(500).json({ error: "Server error" });
   }
 });
 
app.get("/api/users", authMiddleware, async (req, res) => {
  try {
    const me = req.userId;
    const users = await User.find({ _id: { $ne: me } })
      .select("_id name email")
      .sort({ name: 1 })
      .lean();
    console.log("GET /api/users -> me:", me, "count:", users.length);
    return res.json({
      users: users.map((u) => ({
        id: u._id.toString(),
        name: u.name,
        email: u.email
      }))
    });
  } catch {
    return res.status(500).json({ error: "Server error" });
  }
});

app.get("/api/messages/:roomId", authMiddleware, async (req, res) => {
  try {
    const { roomId } = req.params;
    const items = await Message.find({ roomId })
      .sort({ createdAt: 1 })
      .limit(200)
      .lean();
    return res.json({
      messages: items.map((m) => ({
        id: m._id.toString(),
        roomId: m.roomId,
        userId: m.userId.toString(),
        text: m.text,
        time: m.createdAt
      }))
    });
  } catch {
    return res.status(500).json({ error: "Server error" });
  }
});

app.get("/api/messages/dm/:otherUserId", authMiddleware, async (req, res) => {
  try {
    const other = req.params.otherUserId;
    const me = req.userId;
    const roomId = dmRoomId(me, other);
    const items = await Message.find({ roomId })
      .sort({ createdAt: 1 })
      .limit(500)
      .lean();
    return res.json({
      messages: items.map((m) => ({
        id: m._id.toString(),
        roomId: m.roomId,
        userId: m.userId.toString(),
        text: m.text,
        time: m.createdAt
      }))
    });
  } catch {
    return res.status(500).json({ error: "Server error" });
  }
});

app.get("/api/presence", authMiddleware, async (req, res) => {
  try {
    const ids = Array.from(onlineCounts.keys()).map(String);
    return res.json({ onlineUserIds: ids });
  } catch {
    return res.status(500).json({ error: "Server error" });
  }
});

 const httpServer = createServer(app);
 const io = new Server(httpServer, {
   cors: { origin: ORIGINS }
 });
 
const onlineCounts = new Map();
const socketsByUser = new Map();

io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token) return next(new Error("Unauthorized"));
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    socket.data.uid = payload.uid;
    next();
  } catch {
    next(new Error("Unauthorized"));
  }
});

io.on("connection", (socket) => {
  const uid = socket.data.uid;
  onlineCounts.set(uid, (onlineCounts.get(uid) || 0) + 1);
  const set = socketsByUser.get(uid) || new Set();
  set.add(socket.id);
  socketsByUser.set(uid, set);
  io.emit("presence", { userId: uid, online: true });
   socket.on("join", (roomId) => {
     socket.join(roomId);
   });
  socket.on("leave", (roomId) => {
    try {
      socket.leave(roomId);
    } catch {}
  });
  socket.on("message:send", async ({ roomId, text, toUserId }) => {
    const userId = socket.data.uid;
    if ((!roomId && !toUserId) || !text || !userId) return;
    if (!roomId && toUserId) {
      roomId = dmRoomId(userId, toUserId);
    }
    const msg = await Message.create({ roomId, text, userId });
     io.to(roomId).emit("message", {
       id: msg._id.toString(),
       roomId,
       text,
       userId,
       time: msg.createdAt
     });
     socket.emit("message:ack", { id: msg._id.toString() });
   });
  socket.on("message:received", ({ id, roomId, senderId }) => {
    const targets = socketsByUser.get(String(senderId));
    if (targets) {
      for (const sid of targets) {
        io.to(sid).emit("message:delivered", { id });
      }
    }
  });
  socket.on("typing", ({ roomId, typing }) => {
    const userId = socket.data.uid;
    if (!roomId || typeof typing !== "boolean") return;
    io.to(roomId).emit("typing", { roomId, userId, typing });
  });
  socket.on("disconnect", () => {
    const count = (onlineCounts.get(uid) || 1) - 1;
    if (count <= 0) {
      onlineCounts.delete(uid);
      socketsByUser.delete(uid);
      io.emit("presence", { userId: uid, online: false });
    } else {
      onlineCounts.set(uid, count);
      const set2 = socketsByUser.get(uid);
      if (set2) {
        set2.delete(socket.id);
        socketsByUser.set(uid, set2);
      }
    }
  });
 });
 
 async function start() {
   try {
    await mongoose.connect(MONGO_URI);
    console.log("Mongo connected:", MONGO_URI);
    httpServer.listen(PORT, () => {
      console.log("Server listening on port", PORT);
    });
   } catch (e) {
    console.error("Failed to start server:", e);
    process.exit(1);
   }
 }
 
 start();
