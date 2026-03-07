const fs = require("fs");
const path = require("path");

const matchesFolder = path.join(__dirname, "../data/t20s_male_json");
const outputFile = path.join(__dirname, "../data/processed", "matches.json");

try {
    const files = fs.readdirSync(matchesFolder);

    // keep only json files
    const matchFiles = files.filter(file => file.endsWith(".json"));

    // create array of match objects
    const matches = matchFiles.map(file => ({
        file: file,
        id: file.replace(".json", "")
    }));

    fs.writeFileSync(outputFile, JSON.stringify(matches, null, 2));

    console.log(`✅ Created matches.json with ${matches.length} matches.`);
} catch (error) {
    console.error("❌ Error generating matches.json:", error);
}