const fs = require("fs");
const path = require("path");

const dataFolder = path.join(__dirname, "../data/t20s_male_json");
const outputFile = path.join(__dirname, "../data/processed", "scoringData.json");

const matches = fs.readdirSync(dataFolder).filter(match => match.endsWith(".json"));

let outputData = {}

matches.forEach(file => {
    const match = JSON.parse(
        fs.readFileSync(path.join(dataFolder, file))
    );

    try {
        const year = new Date(match.info.dates[0]).getFullYear();
        const innings = match["innings"][0];

        let totalRuns = 0;
        let boundaryRuns = 0;

        innings.overs.forEach(over => {
            over.deliveries.forEach(ball => {
                totalRuns += ball.runs.total;

                if (ball.runs.batter === 4 || ball.runs.batter === 6) {
                    boundaryRuns += ball.runs.batter;
                }

            })
        })

        if (!outputData[year]) { outputData[year] = { matches: 0, totalRuns: 0, boundaryRuns:0 }; }

        outputData[year].matches += 1;
        outputData[year].totalRuns += totalRuns;
        outputData[year].boundaryRuns += boundaryRuns;

    } catch {
        console.log(file);
    }
});

const result = Object.entries(outputData)
    .map(([year, data]) => ({
        year: Number(year),
        avgScore: data.totalRuns / data.matches,
        boundaryPercent: (data.boundaryRuns / data.totalRuns) * 100
    }))
    .sort((a, b) => a.year - b.year);

fs.writeFileSync(outputFile, JSON.stringify(result, null, 2));

console.log("Scoring Data Processed!");
