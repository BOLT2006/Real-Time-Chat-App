import express from "express";
import "dotenv/config";
import cors from "cors";
import connectDB from "./lib/db.js";

import {clerkMiddleware} from "@clerk/express";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use(cors());                       
app.use(clerkMiddleware());

app.get("/health", (req, res) => {
    res.status(200).json({ ok: true });
});

app.listen(PORT, () => {
    connectDB(); // Call the connectDB function to establish a database connection
  console.log(`Server is running at port ${PORT}`);
});
