// ✅ BACKEND (Express server)
import express from "express";
import cors from "cors";
import morgan from "morgan";
import axios from "axios";
import dotenv from "dotenv";
import { hostname } from "os";

dotenv.config();

const app = express();

const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:5173",
  "https://where-by-test-app.onrender.com",
];

// Middleware
app.use(express.json());
app.use(
  cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(morgan("dev"));

const createWherebyRoom = async (endDate) => {
  if (!process.env.TOKEN) {
    throw new Error("Missing WHEREBY API TOKEN in .env");
  }

  const response = await axios.post(
    "https://api.whereby.dev/v1/meetings",
    {
      endDate: endDate || new Date(Date.now() + 60 * 60 * 1000).toISOString(),
      isLocked: true,
      roomMode: "group",
      roomNamePrefix: "vahlay-astro",
      roomNamePattern: "uuid",
      templateType: "viewerMode",
      fields: ["roomUrl", "hostRoomUrl"],
      hostname: hostname(),
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.TOKEN}`,
        "Content-Type": "application/json",
      },
    }
  );

  return response.data;
};

app.post("/api/create-room", async (req, res) => {
  try {
    const { startDate } = req.body;
    const endDate = startDate
      ? new Date(new Date(startDate).getTime() + 24 * 60 * 60 * 1000).toISOString()
      : new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

    const roomData = await createWherebyRoom(endDate);
    const roomName = roomData.roomUrl.split("/").pop();
    const embedUrl = `https://whereby.com/embed/${roomName}`;

    return res.json({
      meeting: {
        ...roomData,
        embedUrl,
      },
    });
  } catch (error) {
    console.error("❌ Error creating room:", error?.response?.data || error.message);
    return res.status(500).json({ error: "Failed to create room" });
  }
});

app.get("/", (req, res) => {
  res.status(200).send("<p>Everything Working Fineeeeee......</p>");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});