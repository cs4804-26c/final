import { useEffect, useState } from "react";
import WormGraph from "./WormGraph";

interface WormData {
  over: number;
  team: string;
  runs: number;
}

interface MatchFile {
  file: string;
  id: string;
}

interface MatchInfo {
  teams: string[];
  venue: string;
  outcome: {
    winner: string;
  };
}

function MatchExplorer() {
  const [matches, setMatches] = useState<MatchFile[]>([]);
  const [selectedMatch, setSelectedMatch] = useState<string | null>(null);
  const [wormData, setWormData] = useState<WormData[]>([]);
  const [teams, setTeams] = useState<string[]>([]);
  const [matchInfo, setMatchInfo] = useState<MatchInfo | null>(null);

  useEffect(() => {
    fetch("./matches.json")
      .then(res => res.json())
      .then(setMatches);
  }, []);

  useEffect(() => {
    if (!selectedMatch) return;

    fetch(`./t20s_male_json/${selectedMatch}`)
      .then(res => res.json())
      .then(match => {

        const team1 = match.info.teams[0];
        const team2 = match.info.teams[1];

        setTeams([team1, team2]);
        setMatchInfo(match.info);

        const worm: WormData[] = [];

        match.innings.forEach((inning: any) => {

          let cumulative = 0;

          inning.overs.forEach((over: any) => {

            if (!over.deliveries) return;

            over.deliveries.forEach((ball: any) => {
              cumulative += ball.runs.total;
            });

            worm.push({
              team: inning.team,
              over: over.over + 1,
              runs: cumulative
            });

          });

        });

        setWormData(worm);
      });

  }, [selectedMatch]);

  return (
    <div className="max-w-6xl mx-auto py-10 space-y-8">

      <div>
        <h1 className="text-4xl font-bold text-slate-800">Match Explorer</h1>

        <p className="text-slate-600 mt-2">Select a match to view the run progression</p>
      </div>

      <div className="bg-white p-6 rounded-xl shadow">

        <label className="block text-sm font-medium text-slate-700 mb-2">Select Match</label>

        <select
          onChange={(e) => setSelectedMatch(e.target.value)}
          defaultValue=""
          className="w-full border border-slate-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
        >
          <option value="" disabled>Select Match</option>

          {matches.map(m => (
            <option key={m.file} value={m.file}>
              {m.id}
            </option>
          ))}
        </select>

      </div>

      {matchInfo && (
        <div className="bg-white p-6 rounded-xl shadow space-y-2">

          <h3 className="text-xl font-semibold text-slate-800">{matchInfo.teams[0]} vs {matchInfo.teams[1]}</h3>

          <p className="text-slate-600">Venue: {matchInfo.venue}</p>

          <p className="text-slate-600">Winner: {matchInfo.outcome.winner}</p>

        </div>
      )}

      {teams.length === 2 && wormData.length > 0 && (
        <div className="bg-white p-6 rounded-xl shadow overflow-x-auto">
          <p className="text-sm text-slate-500 mb-2">Worm graph showing cumulative runs by over for each team</p>
          <WormGraph data={wormData} teams={teams} />
        </div>
      )}

    </div>
  );
}

export default MatchExplorer;