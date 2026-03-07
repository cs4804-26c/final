import * as d3 from "d3";
import { useEffect, useRef } from "react";

interface WormData {
    over: number;
    team: string;
    runs: number;
}

interface Props {
    data: WormData[];
    teams: string[];
}

function WormGraph({ data, teams }: Props) {
    const ref = useRef<SVGSVGElement | null>(null);

    useEffect(() => {
        if (!data.length) return;

        const svg = d3.select(ref.current);
        svg.selectAll("*").remove();

        const width = 700;
        const height = 400;
        const margin = 60;

        const x = d3
            .scaleLinear()
            .domain([0, 20])
            .range([margin, width - margin]);

        const y = d3
            .scaleLinear()
            .domain([0, d3.max(data, d => d.runs)!])
            .nice()
            .range([height - margin, margin]);

        svg.append("g")
            .attr("transform", `translate(0,${height - margin})`)
            .call(d3.axisBottom(x).tickFormat(d3.format("d")));

        svg.append("text")
            .attr("x", width / 2)
            .attr("y", height - 10)
            .attr("text-anchor", "middle")
            .text("Over");

        svg.append("g")
            .attr("transform", `translate(${margin},0)`)
            .call(d3.axisLeft(y));


        svg.append("text")
            .attr("transform", "rotate(-90)")
            .attr("x", -height / 2)
            .attr("y", 20)
            .attr("text-anchor", "middle")
            .text("Cumulative Runs");

        const line = d3.line<WormData>()
            .x(d => x(d.over))
            .y(d => y(d.runs));

        const team1 = data.filter(d => d.team === teams[0])
        const team2 = data.filter(d => d.team === teams[1])

        svg.append("path")
            .datum(team1)
            .attr("fill", "none")
            .attr("stroke", "blue")
            .attr("stroke-width", 2)
            .attr("d", line);

        svg.append("path")
            .datum(team2)
            .attr("fill", "none")
            .attr("stroke", "orange")
            .attr("stroke-width", 2)
            .attr("d", line);

        svg.append("circle").attr("cx", width - 140).attr("cy", margin - 20).attr("r", 6).attr("fill", "blue");
        svg.append("text").attr("x", width - 130).attr("y", margin - 15).text(teams[0]).attr("font-size", "12px");
        svg.append("circle").attr("cx", width - 60).attr("cy", margin - 20).attr("r", 6).attr("fill", "orange");
        svg.append("text").attr("x", width - 50).attr("y", margin - 15).text(teams[1]).attr("font-size", "12px");
    }, [data]);

    return (
        <svg ref={ref} width={700} height={400}></svg>
    );
}

export default WormGraph;