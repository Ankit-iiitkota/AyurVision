// routes/authRoutes.js
const express = require("express");
// const fileUpload = require("express-fileupload");
const path = require('path');
const cookieParser = require("cookie-parser");
const cors = require('cors');
const app = express();
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';
app.use(cors({
    origin: FRONTEND_URL,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: false,
}));

app.use(express.json());
app.use(cookieParser());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Handle malformed JSON body errors from express.json()
app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        console.error('Bad JSON received:', err.message);
        return res.status(400).json({ success: false, message: 'Invalid JSON payload' });
    }
    next();
});

require("dotenv").config();
const PORT = process.env.PORT || 5000
const userRoutes = require("./routes/authRoutes");
const uploadRoute = require("./routes/imageUpload");
const  {dbConnect} = require("./utils/database");
dbConnect();

app.use("/api/user",userRoutes);
app.use("/api/uploadImage",uploadRoute);

// app.use(
//     fileUpload({
//       useTempFiles: true, // Enable temporary file storage
//       tempFileDir: "/tmp/", // Directory for temporary files
//     })
// );

app.get("/", (req,res)=>{
    res.status(200).json({
        message: "Welcome to the API"
    })
});
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({
        success: false,
        message: "Internal server error",
        error: err.message
    });
});
app.listen(PORT, ()=>{
    console.log(`Server is running at Port no. ${PORT}`)
});

// Global error handlers
process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
    // Optionally exit process in production
});
