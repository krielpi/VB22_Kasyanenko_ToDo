const express = require("express");
const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50kb' }));

app.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*"); 
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    if (req.method === "OPTIONS") return res.sendStatus(200);
    next();
});

app.use((req, res, next) => {
    console.log(req.method, req.url);
    next();
});

const tasksRouter = require("./tasks.js");
app.use("/tasks", tasksRouter);

app.listen(PORT, () => console.log("Server running on http://localhost:" + PORT));
