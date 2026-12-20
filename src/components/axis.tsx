import { Axis as D3Axis } from "d3-axis";
import { NumberValue } from "d3-scale";
import { select } from "d3-selection";
import { VNode } from "preact";

function Axis({
  axis,
  transform,
  rotateLabels,
  className,
}: {
  axis: D3Axis<NumberValue> | D3Axis<string> | D3Axis<number>;
  transform: string;
  rotateLabels?: boolean;
  className?: string;
}): VNode {
  return (
    <g
      ref={(current) =>
        select(current as SVGGElement)
          .call(axis)
          .classed("rotate-labels", !!rotateLabels)
      }
      className={className}
      transform={transform}
    />
  );
}

export default Axis;
