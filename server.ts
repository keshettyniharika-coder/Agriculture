import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import Database from "better-sqlite3";
import dotenv from "dotenv";

dotenv.config();

const db = new Database("agrosmart.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    password TEXT,
    name TEXT
  );

  CREATE TABLE IF NOT EXISTS recommendations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    location TEXT,
    soil_type TEXT,
    soil_moisture REAL,
    temperature REAL,
    rainfall REAL,
    humidity REAL,
    water_resources TEXT,
    budget TEXT,
    risk_tolerance TEXT,
    recommended_crop TEXT,
    confidence_score REAL,
    expected_yield REAL,
    risk_level TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Auth Routes
  app.post("/api/auth/register", (req, res) => {
    const { email, password, name } = req.body;
    try {
      const stmt = db.prepare("INSERT INTO users (email, password, name) VALUES (?, ?, ?)");
      const result = stmt.run(email, password, name);
      res.json({ success: true, userId: result.lastInsertRowid });
    } catch (error) {
      res.status(400).json({ error: "User already exists or invalid data" });
    }
  });

  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE email = ? AND password = ?").get(email, password);
    if (user) {
      res.json({ success: true, user: { id: user.id, email: user.email, name: user.name } });
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  // History Route
  app.get("/api/recommendations/:userId", (req, res) => {
    const { userId } = req.params;
    const history = db.prepare("SELECT * FROM recommendations WHERE user_id = ? ORDER BY created_at DESC").all(userId);
    res.json(history);
  });

  app.post("/api/recommendations", (req, res) => {
    const { 
      userId, location, soil_type, soil_moisture, temperature, 
      rainfall, humidity, water_resources, budget, risk_tolerance,
      recommended_crop, confidence_score, expected_yield, risk_level
    } = req.body;
    
    try {
      const stmt = db.prepare(`
        INSERT INTO recommendations (
          user_id, location, soil_type, soil_moisture, temperature, 
          rainfall, humidity, water_resources, budget, risk_tolerance,
          recommended_crop, confidence_score, expected_yield, risk_level
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      stmt.run(
        userId, location, soil_type, soil_moisture, temperature, 
        rainfall, humidity, water_resources, budget, risk_tolerance,
        recommended_crop, confidence_score, expected_yield, risk_level
      );
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to save recommendation" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.resolve(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
