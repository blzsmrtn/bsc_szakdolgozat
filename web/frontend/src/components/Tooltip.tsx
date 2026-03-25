import { createPopper } from "@popperjs/core";
import { useEffect, useRef } from "react";

export default function Tooltip({ title, reference }: { title: string; reference: HTMLElement }) {
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (tooltipRef.current && reference) {
      const popperInstance = createPopper(reference, tooltipRef.current, {
        placement: "top",
        modifiers: [
          { name: "flip", options: { fallbackPlacements: ["bottom"] } },
          { name: "preventOverflow", options: { boundary: document.body } },
          {
            name: "offset",
            options: {
              offset: [0, 8],
            },
          },
        ],
      });

      return () => popperInstance.destroy();
    }
  }, [reference]);

  const formatTooltipTitle = (title: string) => {
    const lines = title.split("\n").map((line, index) => (
      <div key={index} className="whitespace-pre-wrap">
        {line}
      </div>
    ));
    return <>{lines}</>;
  };

  return (
    <div
      ref={tooltipRef}
      className="bg-base-100 text-base-content text-sm px-3 py-2 rounded-md shadow-md z-10"
    >
      {formatTooltipTitle(title)}
    </div>
  );
}
