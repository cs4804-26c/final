import { useEffect, useState } from "react";
import LineChart from "./LineChart";
import RunRateHeatmap from "./RunRateHeatmap";
import "../App.css";

interface ScoringData {
    year: number;
    avgScore: number;
    boundaryPercent: number;
}

interface RunRateData {
    year: number;
    over: number;
    avgRuns: number;
}

function Dashboard() {
    const [scoringData, setScoringData] = useState<ScoringData[]>([]);
    const [runRateData, setRunRateData] = useState<RunRateData[]>([]);
    const [selected, setSelected] = useState<[number, number] | null>(null);

    useEffect(() => {
        fetch("./scoringData.json")
            .then(res => res.json())
            .then(setScoringData);

        fetch("./runRateData.json")
            .then(res => res.json())
            .then(setRunRateData);
    }, []);

    return (
        <div className="max-w-10xl mx-auto pt-6 space-y-8">
            <h1 className="text-3xl font-bold mb-8">T20 Match Trends</h1>
            <h3 className="text-xl font-semibold mb-10">Explore trends in scoring, boundary percentage, and run-rate<br></br>in men's t20 international cricket through these interactive charts!</h3>

            <div className="bg-slate-100 p-6 rounded-lg shadow border">
                <h2 className="text-xl font-semibold mb-3">
                    Key Insights
                </h2>

                <ul className="list-disc list-inside space-y-2 text-slate-700">
                    <li>Average T20 scores and boundary percentage have remained consistent.</li>
                    <li>There is a correlation between average runs scored and boundary percentage.</li>
                    <li>The heatmap shows that the final overs have the highest run rates across years.</li>
                </ul>
            </div>

            <div className="bg-blue-50 p-4 rounded-lg shadow-inner border-l-4 border-blue-400 mb-6">
                <p className="text-blue-900 font-medium">Tip: Brush over the line charts to see how highlighted years correlate with run rates in the heatmap!</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                <div className="bg-white p-6 rounded-lg shadow">
                    <h2 className="text-xl font-semibold mb-4">Average Score by Year</h2>
                    <p className="text-sm text-slate-500 mb-4">Shows the average scores for each year</p>
                    <LineChart data={scoringData} yKey="avgScore" yLabel="Average Score" color="steelblue" xLabel="Year" brush onBrush={setSelected} selection={selected} />
                </div>

                <div className="bg-white p-6 rounded-lg shadow">
                    <h2 className="text-xl font-semibold mb-4">Average Boundary Percent by Year</h2>
                    <p className="text-sm text-slate-500 mb-4">Shows the average percentage of boundaries in each year</p>
                    <LineChart data={scoringData} yKey="boundaryPercent" yLabel="Boundary %" color="crimson" xLabel="Year" brush onBrush={setSelected} selection={selected} />
                </div>

                <div className="bg-white p-6 rounded-lg shadow lg:col-span-2 text-center">
                    <h2 className="text-xl font-semibold mb-4">Average Run Rate per Over by Year</h2>
                    <p className="text-sm text-slate-500 mb-4">Shows the average runs per over per year</p>
                    <div className="flex justify-center">
                        <RunRateHeatmap data={runRateData} selection={selected} />
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;