import { scaleTime as d3ScaleTime, scaleLinear as d3ScaleLinear } from "d3-scale";
import { useContext } from "preact/hooks";
import { DataContext, Division, isFamily } from "../context/data-context";
import { axisBottom as d3AxisBottom, axisLeft as d3AxisLeft } from "d3-axis";
import { DATE_FORMAT, MONTH_FORMAT } from "../formats";
import { translate } from "../svg";
import Axis from "./axis";
import { utcDay as d3UtcDay, utcYear as d3UtcYear } from "d3-time";
import { group as d3Group, min as d3Min, max as d3Max, ascending as d3Ascending } from "d3-array";
import { Row } from "../data";
import { line as d3Line, curveStepAfter as d3CurveStepAfter } from "d3-shape";
import { last } from "../array";
import { forceYLabels } from "../force-labels";
import { Blur } from "./blur";

export interface CumulativeDay {
  date: Date;
  count: number;
}

function toCumulativeDays(rows: Row[]): CumulativeDay[] {
  if (!rows.length) {
    return [];
  }

  const interval = d3UtcDay;
  const byDay = d3Group(rows, (row) => interval.floor(row.timestamp));

  const yearStart = d3UtcYear.floor(d3Min(byDay.keys()) as Date);
  const cumulative: CumulativeDay[] = [
    {
      date: yearStart,
      count: 0,
    },
  ];

  let lastCount = 0;
  Array.from(byDay.keys())
    .sort((a, b) => d3Ascending(a, b))
    .forEach((date) => {
      const count = byDay.get(date)?.length || 0;
      lastCount += count;
      cumulative.push({
        date,
        count: lastCount,
      });
    });

  return cumulative;
}

export function ProgressionChart({
  leaderboardFriendsCount = 0,
  shouldBlur = false,
}: {
  leaderboardFriendsCount: number;
  shouldBlur?: boolean;
}) {
  const padding = { top: 20, left: 50, right: 15, bottom: 50 };
  const { color, byPerson, width, currentYearExtent, division } = useContext(DataContext);
  const height = division == Division.FAMILY ? 200 : 300;

  const widthToFit = width - (padding.left + padding.right);
  const heightToFit = height - (padding.top + padding.bottom);

  const maxY = d3Max(byPerson, ([_key, person]) => person.length) as number;
  const x = d3ScaleTime().domain(currentYearExtent).range([0, widthToFit]).nice();
  const y = d3ScaleLinear().domain([0, maxY]).range([heightToFit, 0]).nice();
  const axisMargin = 10;

  const xAxis = d3AxisBottom(x).tickFormat((d, i) =>
    // These are always scoped to 1 year at a time, return a blank value instead of a second January
    i < 12 ? MONTH_FORMAT(d) : "",
  );
  const yAxis = d3AxisLeft(y);

  const data = byPerson.map(([person, rows]) => {
    const cumulative = toCumulativeDays(rows);

    return {
      person,
      cumulative,
      last: last(cumulative),
    };
  });

  const allLabels = data.map(({ person, last }) => {
    return { person, x: 0, y: y(last.count) };
  });

  const familyLabels = allLabels.filter(({ person }) => isFamily(person));
  const topFriendsLabels = allLabels
    .filter(({ person }) => !isFamily(person))
    .sort((a, b) => d3Ascending(a.y, b.y))
    .slice(0, leaderboardFriendsCount);

  const labels = [...familyLabels, ...topFriendsLabels];

  forceYLabels(labels);

  const line = d3Line<CumulativeDay>()
    .x(({ date }) => x(date))
    .y(({ count }) => y(count))
    .curve(d3CurveStepAfter);

  const DOT_RADIUS = 3;

  const blur = Blur({ enabled: shouldBlur });

  return (
    <svg width={width + padding.left + padding.right} height={height}>
      {blur.definition}
      <Axis
        axis={xAxis}
        transform={translate(padding.left, height - padding.bottom + axisMargin)}
      />
      <Axis axis={yAxis} transform={translate(padding.left, padding.top)} />
      <g transform={translate(padding.left, padding.top)}>
        {data.map(({ person, cumulative, last }, idx) => {
          const { y: labelY } = labels[idx] || {};
          return (
            <g>
              <path className="line" stroke={color(person)} d={line(cumulative) || ""} />
              <circle
                className="dot"
                fill={color(person)}
                r={DOT_RADIUS}
                cx={x(last.date)}
                cy={y(last.count)}
              >
                <title>
                  {person}: {last.count} as of {DATE_FORMAT(last.date)}
                </title>
              </circle>
              {labelY && (
                <text
                  className="end-label"
                  transform={translate(widthToFit + 2 * DOT_RADIUS, labelY)}
                  filter={blur.filter}
                >
                  {person}
                </text>
              )}
            </g>
          );
        })}
      </g>
    </svg>
  );
}
