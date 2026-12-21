import express from "express";
import "dotenv/config";
import connectDB from "./lib/db.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.get("/health", (req, res) => {
    res.status(200).json({ ok: true });
});

app.listen(PORT, () => {
    connectDB(); // Call the connectDB function to establish a database connection
  console.log(`Server is running at port ${PORT}`);
});
