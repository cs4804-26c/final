import { useEffect, useRef } from "react";
import * as d3 from "d3";

interface DataPoint {
  year: number;
  avgScore?: number;
  boundaryPercent?: number;
}

interface LineChartProps {
  data: DataPoint[];
  yKey: keyof DataPoint;
  yLabel: string;
  color: string;
  xLabel?: string;
  brush?: boolean;
  onBrush?: (range: [number, number] | null) => void;
  selection?: [number, number] | null;
}

function LineChart({ data, yKey, yLabel, color, xLabel, brush = false, onBrush, selection }: LineChartProps) {
  const ref = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!data || data.length === 0) return;

    const svg = d3.select(ref.current);
    svg.selectAll("*").remove();

    const width = 700;
    const height = 400;
    const margin = 60;

    const x = d3
      .scaleLinear()
      .domain(d3.extent(data, d => d.year) as [number, number])
      .range([margin, width - margin]);

    const y = d3
      .scaleLinear()
      .domain([
        0,
        d3.max(data, d => (d[yKey] as number) ?? 0) as number
      ])
      .nice()
      .range([height - margin, margin]);

    svg.append("g")
      .attr("transform", `translate(0,${height - margin})`)
      .call(d3.axisBottom(x).tickFormat(d3.format("d")));

    svg.append("text")
      .attr("text-anchor", "middle")
      .attr("x", width / 2)
      .attr("y", height - 10)
      .text(xLabel || "Year");

    svg.append("g")
      .attr("transform", `translate(${margin},0)`)
      .call(d3.axisLeft(y));

    svg.append("text")
      .attr("text-anchor", "middle")
      .attr("x", -margin)
      .attr("y", 20)
      .attr("transform", "rotate(-90)")
      .text(yLabel);

    const line = d3.line<DataPoint>()
      .x(d => x(d.year))
      .y(d => y(d[yKey] as number));

    svg.append("path")
      .datum(data)
      .attr("fill", "none")
      .attr("stroke", color)
      .attr("stroke-width", 2)
      .attr("d", line);

    if (selection) {
      const [start, end] = selection;
      const highlightedData = data.filter(d => d.year >= start && d.year <= end);

      svg.append("path")
        .datum(highlightedData)
        .attr("fill", "none")
        .attr("stroke", "orange")
        .attr("stroke-width", 3)
        .attr("d", line);

      svg.selectAll("circle.highlight")
        .data(highlightedData)
        .join("circle")
        .attr("class", "highlight")
        .attr("cx", d => x(d.year))
        .attr("cy", d => y(d[yKey] as number))
        .attr("r", 5)
        .attr("fill", "orange")
        .attr("stroke", "#000")
        .attr("stroke-width", 1);
    }
    
    if (brush && onBrush) {
      const brushBehavior = d3.brushX()
        .extent([[margin, margin], [width - margin, height - margin]])
        .on("end", (event) => {
          if (!event.selection) {
            onBrush(null);
          } else {
            const [x0, x1] = event.selection;
            const year0 = Math.round(x.invert(x0));
            const year1 = Math.round(x.invert(x1));
            onBrush([Math.min(year0, year1), Math.max(year0, year1)]);
          }
        });

      svg.append("g")
        .attr("class", "brush")
        .call(brushBehavior);
    }

  }, [data, yKey, color, brush, onBrush, yLabel, xLabel, selection]);

  return (
    <>
      <svg ref={ref} width={700} height={400}></svg>
    </>
  );
}

export default LineChart;