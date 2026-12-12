import "dotenv/config";
import { Pinecone } from "@pinecone-database/pinecone";

const apiKey = process.env.PINECONE_API_KEY;

if (!apiKey || apiKey === "your_pinecone_api_key") {
  throw new Error("Set PINECONE_API_KEY in your .env file.");
}

export const pinecone = new Pinecone({ apiKey });
