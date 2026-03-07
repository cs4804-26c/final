const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 5000;

const path = require("path");
const fs = require("fs");

app.use(cors());
app.use(express.json());

app.get("/scoringData", (req, res) => {
    const data = JSON.parse(
        fs.readFileSync(path.join(__dirname, "data/processed/scoringData.json"))
    );
    res.json(data);
})

app.get("/runRateData", (req, res) => {
    const data = JSON.parse(
        fs.readFileSync(path.join(__dirname, "data/processed/runRateData.json"))
    );
    res.json(data);
})

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});