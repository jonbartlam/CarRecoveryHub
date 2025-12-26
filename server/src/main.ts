import cors from "cors";
import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import recoveryRoutes from "./routes/recoveryRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const PORT = process.env.PORT || 3001;
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/carrecoveryhub";

// Connect to MongoDB
mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log("Connected to MongoDB");
  })
  .catch((error) => {
    console.error("MongoDB connection error:", error);
  });

// Routes
app.use("/api/recoveries", recoveryRoutes);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
