import { ComponentChildren } from "preact";

interface BlurParts {
  /**
   * Render this element inside an SVG somewhere to define the filter
   */
  definition: ComponentChildren;
  /**
   * Render this as as filter={blur.filter} to blur an SVG element
   */
  filter: string | undefined;
}

export function Blur({
  id = "blur",
  enabled = false,
}: {
  id?: string;
  enabled: boolean;
}): BlurParts {
  if (enabled) {
    return {
      definition: (
        <filter id={id}>
          <feGaussianBlur in="SourceGraphic" stdDeviation="8" />
        </filter>
      ),
      filter: `url(#${id})`,
    };
  } else {
    return {
      definition: <></>,
      filter: undefined,
    };
  }
}
