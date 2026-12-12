import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey || apiKey === "your_gemini_api_key") {
  throw new Error("Set GEMINI_API_KEY in your .env file.");
}

export const gemini = new GoogleGenAI({ apiKey });
