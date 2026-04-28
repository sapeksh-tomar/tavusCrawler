import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Tavus API Base URL
  const TAVUS_API_ROOT = "https://tavusapi.com/v2";

  // Helper to get API Key (either from ENV or Request headers)
  const getApiKey = (req: express.Request) => {
    return (req.headers["x-tavus-api-key"] as string) || process.env.TAVUS_API_KEY;
  };

  // API Routes
  app.post("/api/crawl", async (req, res) => {
    const apiKey = getApiKey(req);
    if (!apiKey) {
      return res.status(401).json({ error: "Tavus API Key is required" });
    }

    try {
      const response = await axios.post(`${TAVUS_API_ROOT}/documents`, req.body, {
        headers: {
          "x-api-key": apiKey,
          "Content-Type": "application/json",
        },
      });
      res.json(response.data);
    } catch (error: any) {
      console.error("Crawl error:", error.response?.data || error.message);
      res.status(error.response?.status || 500).json(error.response?.data || { error: "Failed to start crawl" });
    }
  });

  app.get("/api/status/:id", async (req, res) => {
    const apiKey = getApiKey(req);
    const { id } = req.params;
    if (!apiKey) {
      return res.status(401).json({ error: "Tavus API Key is required" });
    }

    try {
      const response = await axios.get(`${TAVUS_API_ROOT}/documents/${id}`, {
        headers: {
          "x-api-key": apiKey,
        },
      });
      res.json(response.data);
    } catch (error: any) {
      console.error("Status error:", error.response?.data || error.message);
      res.status(error.response?.status || 500).json(error.response?.data || { error: "Failed to get status" });
    }
  });

  app.get("/api/segments/:id", async (req, res) => {
    const apiKey = getApiKey(req);
    const { id } = req.params;
    if (!apiKey) {
      return res.status(401).json({ error: "Tavus API Key is required" });
    }

    try {
      // List segments filtered by document_id
      const response = await axios.get(`${TAVUS_API_ROOT}/segments`, {
        params: { document_id: id },
        headers: {
          "x-api-key": apiKey,
        },
      });
      res.json(response.data);
    } catch (error: any) {
      console.error("Segments error:", error.response?.data || error.message);
      res.status(error.response?.status || 500).json(error.response?.data || { error: "Failed to fetch segments" });
    }
  });

  app.post("/api/recrawl/:id", async (req, res) => {
    const apiKey = getApiKey(req);
    const { id } = req.params;
    if (!apiKey) {
      return res.status(401).json({ error: "Tavus API Key is required" });
    }

    try {
      const response = await axios.post(`${TAVUS_BASE_URL}/${id}/recrawl`, {}, {
        headers: {
          "x-api-key": apiKey,
        },
      });
      res.json(response.data);
    } catch (error: any) {
      console.error("Recrawl error:", error.response?.data || error.message);
      res.status(error.response?.status || 500).json(error.response?.data || { error: "Failed to recrawl" });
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
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
