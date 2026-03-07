import { useEffect, useRef } from "react";
import * as d3 from "d3";

interface HeatmapData {
  year: number;
  over: number;
  avgRuns: number;
}

interface RunRateHeatmapProps {
  data: HeatmapData[];
  selection?: [number, number] |null;
}

function RunRateHeatmap({ data, selection }: RunRateHeatmapProps) {
  const ref = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!data || data.length === 0) return;

    const svg = d3.select(ref.current);
    svg.selectAll("*").remove();

    const margin = { top: 40, right: 20, bottom: 40, left: 60 };
    const width = 800;
    const height = 500;

    const container = svg
      .attr("width", width)
      .attr("height", height)
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const years = Array.from(new Set(data.map(d => d.year))).sort((a, b) => a - b);

    const x = d3.scaleBand<number>()
      .domain(d3.range(1, 21))
      .range([0, width - margin.left - margin.right])
      .padding(0.05);

    const y = d3.scaleBand<number>()
      .domain(years)
      .range([0, height - margin.top - margin.bottom])
      .padding(0.05);

    const color = d3.scaleSequential(d3.interpolateYlOrRd)
      .domain(d3.extent(data, d => d.avgRuns) as [number, number]);

    container.append("g")
      .attr("transform", `translate(0,${height - margin.bottom - margin.top})`)
      .call(d3.axisBottom(x));

    container.append("g")
      .call(d3.axisLeft(y));

    svg.append("text")
      .attr("text-anchor", "middle")
      .attr("x", width / 2)
      .attr("y", height - 10)
      .text("Over");

    svg.append("text")
      .attr("text-anchor", "middle")
      .attr("transform", `translate(15, ${height / 2}) rotate(-90)`)
      .text("Year");

    container.selectAll("rect")
      .data(data)
      .enter()
      .append("rect")
      .attr("x", d => x(d.over)!)
      .attr("y", d => y(d.year)!)
      .attr("width", x.bandwidth())
      .attr("height", y.bandwidth())
      .attr("fill", d => {
        if (!selection) return color(d.avgRuns);
        const [startYear, endYear] = selection;
        return d.year >= startYear && d.year <= endYear
          ? color(d.avgRuns)      
          : "#eee";               
      })
      .attr("stroke", "#fff")
      .attr("stroke-width", 1)
      .append("title")
      .text(d => `Year: ${d.year}, Over: ${d.over}, Avg Runs: ${d.avgRuns.toFixed(2)}`);

  }, [data, selection]);

  return <svg ref={ref}></svg>;
}

export default RunRateHeatmap;