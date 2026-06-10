import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

// Initialize environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Body parser
app.use(express.json());

// Lazy-initialized Gemini Client
let geminiClient: GoogleGenAI | null = null;

function getGemini(): GoogleGenAI {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not defined. Please add it via the Secrets panel in the AI Studio sidebar.");
  }
  if (!geminiClient) {
    geminiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return geminiClient;
}

// ==================== API ENDPOINTS ====================

// Health check and api key status
app.get("/api/health", (req, res) => {
  const hasKey = !!process.env.GEMINI_API_KEY;
  res.json({
    status: "ok",
    apiKeyConfigured: hasKey,
    timestamp: new Date().toISOString()
  });
});

// Endpoint: AI Workspace Chat (stateless history conversation)
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, systemInstruction } = req.body;
    
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Invalid 'messages' parameter. Must be an array." });
    }

    const ai = getGemini();

    const formattedContents = messages.map((msg: any) => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }]
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: formattedContents,
      config: {
        systemInstruction: systemInstruction || "You are an expert workspace partner and brainstorming companion. You help users organize ideas, improve notes, and generate task lists. Always respond in markdown style with friendly and professional output.",
        temperature: 0.7,
      }
    });

    res.json({
      content: response.text || "No response text generated.",
    });
  } catch (error: any) {
    console.error("Chat API error:", error);
    res.status(500).json({ error: error.message || "An error occurred with Gemini API" });
  }
});

// Endpoint: AI Assist for Notes (improve, summarize, categorize)
app.post("/api/notes/assist", async (req, res) => {
  try {
    const { note, action } = req.body;
    if (!note || typeof note.content !== "string") {
      return res.status(400).json({ error: "Invalid note payload." });
    }

    const ai = getGemini();
    let prompt = "";
    
    switch (action) {
      case "summarize":
        prompt = `Generate a concise summary of the following note. Include 3 bullet key takeaways at the end.\n\nTitle: ${note.title}\nContent:\n${note.content}`;
        break;
      case "improve":
        prompt = `Polish and improve the writing, layout, and structure of the following note. Keep all key details intact, format elegantly using markdown headers, bullet points, or bold text for readability. Do not change the original message scope:\n\nTitle: ${note.title}\nContent:\n${note.content}`;
        break;
      case "insights":
        prompt = `Analyze the note below and extract actionable insights, open questions, or recommendations to follow. Format as an elegant markdown summary:\n\nTitle: ${note.title}\nContent:\n${note.content}`;
        break;
      default:
        prompt = `Structure this content cleanly using markdown:\n\nTitle: ${note.title}\nContent:\n${note.content}`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are a professional research cataloger. You format notes perfectly using clear, professional markdown.",
        temperature: 0.3,
      }
    });

    res.json({
      result: response.text || ""
    });
  } catch (error: any) {
    console.error("Notes assist error:", error);
    res.status(500).json({ error: error.message || "An error occurred with Gemini AI Note Assist." });
  }
});

// Endpoint: Task planner breakdown generator
app.post("/api/tasks/breakdown", async (req, res) => {
  try {
    const { title } = req.body;
    if (!title || typeof title !== "string") {
      return res.status(400).json({ error: "Invalid task title." });
    }

    const ai = getGemini();

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Propose an implementation plan or logical subtasks to accomplish the following task: "${title}"`,
      config: {
        systemInstruction: "You represent an elite technical project manager. Return suggestions as a flat JSON schema object.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            subtasks: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "A chronological list of 3 to 6 logical subtask names that are concise and highly actionable."
            },
            recommendedPriority: {
              type: Type.STRING,
              description: "The ideal priority for this task based on effort and impact. Must be either 'low', 'medium', or 'high'."
            }
          },
          required: ["subtasks", "recommendedPriority"]
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);
  } catch (error: any) {
    console.error("Task breakdown error:", error);
    res.status(500).json({ error: error.message || "An error occurred with Gemini API Task breakdown" });
  }
});

// ==================== VITE MIDDLEWARE & STATIC SERVING ====================

async function bootstrap() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite dev middleware attached.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Production static build routing active.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Smart Website backend running on port ${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error("Backend bootstrap failed:", err);
});
