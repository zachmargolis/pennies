import { scaleTime as d3ScaleTime } from "d3-scale";
import { useContext } from "preact/hooks";
import { DataContext } from "../context/data-context";
import { axisBottom as d3AxisBottom } from "d3-axis";
import { MONTH_FORMAT } from "../formats";
import { translate } from "../svg";
import Axis from "./axis";

export function ProgressionChart() {
  const padding = { top: 20, left: 15, right: 15, bottom: 50 };
  const height = 200;
  const { byPerson, width, currentYearExtent, currentYear } = useContext(DataContext);

  const x = d3ScaleTime().domain(currentYearExtent).range([0, width]).nice();
  const axisMargin = 10;

  const xAxis = d3AxisBottom(x).tickFormat((d, i) =>
    // These are always scoped to 1 year at a time, return a blank value instead of a second January
    i < 12 ? MONTH_FORMAT(d) : "",
  );



  return <svg
    width={width + padding.left + padding.right}
    height={height}
  >
    <Axis axis={xAxis} transform={translate(padding.left, height - padding.bottom + axisMargin)} />
  </svg>
}