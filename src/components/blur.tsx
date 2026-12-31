import { ComponentChildren } from "preact";

interface BlurParts {
  definition: ComponentChildren;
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
