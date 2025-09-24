import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import postRoutes from "./routes/posts.routes.js";
import userRoutes from "./routes/user.routes.js";

dotenv.config();

const app = express();


app.use(cors());
app.use(express.json());


app.use(postRoutes);
app.use(userRoutes);


app.use(express.static("uploads"))

const start = async () => {
    try {

        await mongoose.connect(process.env.MONGO_URL);
        console.log("Connected to MongoDB successfully");
        

        app.listen(9090, () => {
            console.log("Server is running on port 9090");
        });
    } catch (error) {
        console.error("Failed to start server:", error);
        process.exit(1);
    }
};

start();
                      