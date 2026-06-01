import {
  forceSimulation as d3ForceSimulation,
  forceCollide as d3ForceCollide,
  forceX as d3ForceX,
  forceY as d3ForceY,
} from "d3-force";

interface YLabel {
  y: number;
}

/**
 * Runs a small force-layout, intended to space out labels vertically (such as at the end of a chart along the Y-axis)
 */
export function forceYLabels(toLabel: YLabel[]): void {
  const simulation = d3ForceSimulation(toLabel)
    .force("x", d3ForceX(0))
    .force(
      "y",
      d3ForceY(({ y }: YLabel) => y),
    )
    .force("collide", d3ForceCollide(4))
    .stop();

  for (let tick = 0; tick < 120; ++tick) {
    simulation.tick();
  }
}
