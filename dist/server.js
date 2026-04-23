import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = 3000;
app.use(cors());
app.use(express.json());
const publicDir = path.join(__dirname, "..", "public");
app.use(express.static(publicDir));
const rackFilePath = path.join(__dirname, "..", "racks.json");
const rackData = JSON.parse(fs.readFileSync(rackFilePath, "utf-8"));
const racks = rackData.map((rack) => ({
    ...rack,
    active: false,
}));
const clients = new Set();
function broadcastState() {
    const data = `data: ${JSON.stringify(racks)}\n\n`;
    for (const client of clients) {
        client.write(data);
    }
}
function getClientIp(req) {
    const forwarded = req.headers["x-forwarded-for"];
    if (typeof forwarded === "string") {
        return forwarded.split(",")[0].trim();
    }
    const rawIp = req.socket.remoteAddress ?? "unknown";
    // Express often gives IPv6-formatted IPv4 addresses.
    // Example:
    // ::ffff:192.168.0.101
    if (rawIp.startsWith("::ffff:")) {
        return rawIp.substring(7);
    }
    return rawIp;
}
app.get("/state", (_req, res) => {
    res.json(racks);
});
app.get("/events", (req, res) => {
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders();
    clients.add(res);
    const clientIp = getClientIp(req);
    const rack = racks.find((item) => item.ip === clientIp);
    if (rack && !rack.active) {
        rack.active = true;
        broadcastState();
    }
    else {
        res.write(`data: ${JSON.stringify(racks)}\n\n`);
    }
    req.on("close", () => {
        clients.delete(res);
    });
});
app.post("/reset", (_req, res) => {
    for (const rack of racks) {
        rack.active = false;
    }
    broadcastState();
    res.status(204).send();
});
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
