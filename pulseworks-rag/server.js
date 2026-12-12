import "dotenv/config";
import express from "express";
import multer from "multer";
import documentRoutes from "./routes/documentRoutes.js";

const app = express();
const port = Number(process.env.PORT) || 5000;

app.use(express.json());
app.use("/api/documents", documentRoutes);

app.get("/", (_req, res) => {
  res.type("html").send(`
    <!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>PulseWorks RAG</title>
        <style>
          body {
            margin: 0;
            min-height: 100vh;
            display: grid;
            place-items: center;
            font-family: Arial, sans-serif;
            background: #f4f7fb;
            color: #172033;
          }
          main {
            max-width: 640px;
            margin: 24px;
            padding: 32px;
            border-radius: 16px;
            background: white;
            box-shadow: 0 12px 32px rgba(23, 32, 51, 0.12);
            text-align: center;
          }
          .status {
            color: #16843b;
            font-weight: 700;
          }
        </style>
      </head>
      <body>
        <main>
          <h1>PulseWorks RAG</h1>
          <p class="status">RAG is running on localhost</p>
          <p><a href="/api/documents/upload">Document upload API</a></p>
          <p><a href="/api/documents/ask">Question and answer API</a></p>
        </main>
      </body>
    </html>
  `);
});

app.use((error, _req, res, _next) => {
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    res.status(400).json({ error: "Request body must be valid JSON." });
    return;
  }

  if (error instanceof multer.MulterError) {
    res.status(error.code === "LIMIT_FILE_SIZE" ? 413 : 400).json({ error: error.message });
    return;
  }

  if (error.message === "Only .txt documents are allowed.") {
    res.status(400).json({ error: error.message });
    return;
  }

  const errorStatus = error.status ?? error.statusCode;
  const errorText = `${error.message ?? ""} ${error.body ?? ""}`;

  if (errorStatus === 403 || errorStatus === 429 || errorText.includes("PERMISSION_DENIED")) {
    const geminiBillingError =
      errorStatus === 403 &&
      errorText.includes("Gemini API free tier is not available");

    res.status(errorStatus === 429 ? 429 : 403).json({
      error: geminiBillingError
        ? "Gemini rejected this API key because the Gemini API project requires billing. Enable billing or replace GEMINI_API_KEY with an eligible API key."
        : "Gemini request was rejected or rate-limited. Check the GEMINI_API_KEY and try again.",
    });
    return;
  }

  console.error(error);
  res.status(500).json({ error: "The request could not be completed." });
});

app.listen(port, () => {
  console.log(`PulseWorks RAG server listening on port ${port}`);
});
