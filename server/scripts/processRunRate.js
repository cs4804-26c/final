const fs = require("fs");
const path = require("path");

const dataFolder = path.join(__dirname, "../data/t20s_male_json");
const outputFile = path.join(__dirname, "../data/processed", "runRateData.json");

const matches = fs.readdirSync(dataFolder).filter(match => match.endsWith(".json"));

let outputData = {}

matches.forEach(file => {
    const match = JSON.parse(
        fs.readFileSync(path.join(dataFolder, file))
    );

    try {
        const year = new Date(match.info.dates[0]).getFullYear();
        const innings = match["innings"][0];

        if (!outputData[year]) { outputData[year] = {} }

        innings.overs.forEach((over, index) => {
            const overNum = index+1;
            let overRuns = 0;

            over.deliveries.forEach(ball => {
                overRuns += ball.runs.total;
            });

            if (!outputData[year][overNum]) { outputData[year][overNum] = { matches: 0, runs: 0} }

            outputData[year][overNum].matches += 1;
            outputData[year][overNum].runs += overRuns;
        })

    } catch {
        console.log(file);
    }

});

let result = [];

Object.entries(outputData).forEach(([year, overs]) => {
    Object.entries(overs).forEach(([over, data]) => {
        result.push({
            year: Number(year),
            over: Number(over),
            avgRuns: data.runs / data.matches
        });
    });
});

result.sort((a, b) => 
    a.year === b.year
        ? a.over - b.over
        : a.year - b.year
);

fs.writeFileSync(outputFile, JSON.stringify(result, null, 2));

console.log("Run Rate Data Processed!");