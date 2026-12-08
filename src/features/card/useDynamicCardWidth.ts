import { useLayoutEffect, useRef, useState } from "react";

export function useDynamicCardWidth(divisor = 1.7) {

  const boxRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number>(0);

  useLayoutEffect(() => {
    const rect = boxRef.current?.getBoundingClientRect();
    if (!rect) return;

    setHeight(rect.height);

    // const observer = new ResizeObserver((entries) => {
    //   for (const entry of entries) {
    //     const borderBoxHeight = entry.borderBoxSize?.[0]?.blockSize;
    //     setHeight(borderBoxHeight ?? entry.contentRect.height);
    //   }
    // });

    // observer.observe(element);
    // return () => observer.disconnect();
  }, []);

  const cardWidthStyle = {
    '--card-width': `${height / divisor}px`
  } as React.CSSProperties;

  return { boxRef, cardWidthStyle };
}