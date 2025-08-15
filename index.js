import callApi from "./httpClient.js";
import express from "express";
import { fetchCity } from "./cityService.js";

const app = express();

app.use(express.json());


app.get("/cities", async (req, res) => {
  const { page = 1, limit = 10, country } = req.query;
  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);

  if (pageNum < 1 || limitNum < 1) {
    return res.status(400).json({ error: "Invalid page or limit" });
  }

  try {
    return res.json(await fetchCity(country, pageNum, limitNum));
  } catch (error) {
    console.error("Error fetching cities:", error);
    res.status(500).json({ error: "Error fetching cities" });
  }
});

// Start server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
