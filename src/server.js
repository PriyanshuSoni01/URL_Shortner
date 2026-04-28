import express from "express";
import morgan from "morgan";
import cors from "cors";
import dotenv from "dotenv";
import urlRoutes from "./routes/urlRoutes.js";
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

app.use('/api',urlRoutes);
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
