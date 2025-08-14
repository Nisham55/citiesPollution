import callApi from "./httpClient.js";
import express from "express";
const app = express();

// Middleware to parse JSON requests
app.use(express.json());

// Basic route
app.get("/", async (req, res) => {
    const test = await callApi("/pollution?country=PL&page=1&limit=100");

  return res.json(test);
});

app.get("/cities", (req, res) => {
    const { page = 1, limit = 10, country } = req.query;
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);

    if (pageNum < 1 || limitNum < 1) {
      return res.status(400).json({ error: "Invalid page or limit" });
    }
    
    
  res.send("Hello from Express!");
});

// Start server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
