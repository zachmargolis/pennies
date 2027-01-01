import { readFileSync } from "node:fs";
import { csvParse } from "d3-dsv";
import { max as d3Max } from "d3-array";
import { renderToString } from "preact-render-to-string";
import { App } from "./app";
import { convertRow, Row } from "./data";
import { BeePlot } from "./components/beeplot";
import { DataContextProvider } from "./context/data-context";

let data: Row[] | undefined = undefined;

function loadData(): Row[] {
  if (data) {
    return data;
  }

  const csv = readFileSync("./public/pennies.csv", "utf-8");
  data = csvParse(csv).map(convertRow);
  return data;
}

export function render() {
  const html = renderToString(<App data={loadData()} isInteractive={false} />);
  return { html };
}

export function renderSVG({ width, height }: { width: number; height: number }) {
  const html = renderToString(
    <DataContextProvider data={loadData()} width={width}>
      <BeePlot showNames={false} height={height} width={width} />
    </DataContextProvider>,
  );
  return { svg: html };
}

export function currentYear(): number {
  return d3Max(loadData(), (d: Row) => d.timestamp.getFullYear()) as number;
}
