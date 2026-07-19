import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // JSON request body parser with generous limit
  app.use(express.json({ limit: "10mb" }));

  // API Route: Generate AI insights based on customer support data
  app.post("/api/analyze", async (req, res) => {
    try {
      const { summaryData } = req.body;
      if (!summaryData) {
        return res.status(400).json({ error: "No support ticket data summary provided." });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ 
          error: "GEMINI_API_KEY is not configured on the server. Please check your secrets." 
        });
      }

      // Initialize GoogleGenAI SDK on server side
      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const prompt = `You are a world-class Customer Experience Officer (CXO) and Support Operations Analyst.
Analyze the following aggregated customer support dashboard data and provide a comprehensive executive audit.

Aggregated Support Data:
${JSON.stringify(summaryData, null, 2)}

Please provide:
1. **Executive Summary**: A concise, high-impact assessment of overall support health, ticket resolution rates, and customer satisfaction (CSAT) trends.
2. **Key Driver Analysis**: What products, channels, or ticket types are causing the most friction? Highlight the main problem areas.
3. **Strategic Recommendations**: 3-4 specific, actionable recommendations for product improvement, channel optimization, or support workflow enhancements to drive down ticket volume and boost CSAT.

Format your response in clean, executive-level Markdown. Do not include any filler text or developer notes. Use bold text, elegant lists, and subtle section dividers.`;

      const result = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
      });

      res.json({ insights: result.text });
    } catch (error: any) {
      console.error("AI Insights Generation Error:", error);
      res.status(500).json({ error: error.message || "An unexpected error occurred on the server." });
    }
  });

  // Vite middleware integration for development, or static file serving for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Dev mode: Vite dev server mounted as middleware");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Production mode: Serving static files from", distPath);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
