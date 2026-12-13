import { trigrams } from "./knowledge/tradition";
export function Dial({ six = false }: { six?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="-50 -50 100 100"
      fill="none"
      stroke="currentColor"
    >
      <circle r="47" />
      <circle r="43" strokeWidth=".6" />
      <circle r="21" />
      {Array.from({ length: six ? 6 : 8 }, (_, i) => (
        <g key={i} transform={"rotate(" + i * (six ? 60 : 45) + ")"}>
          {six ? (
            <>
              <path
                d="M0-21V-43 M0-21L18-11 18 10 0 21-18 10-18-11Z"
                strokeWidth=".7"
              />
              <circle cx="16" cy="-28" r="3.5" fill="currentColor" />
            </>
          ) : (
            trigrams[[5, 6, 3, 4, 2, 7, 1, 0][i]].lines
              .split("")
              .map((b, j) => (
                <path
                  key={j}
                  transform={"translate(0 " + (-27 - j * 5) + ")"}
                  d={b === "1" ? "M-8 0H8" : "M-8 0H-2M2 0H8"}
                  strokeWidth="3"
                />
              ))
          )}
        </g>
      ))}
      {six ? (
        <path fill="currentColor" d="M-12 12L-3-3 12-12 3 3Z" />
      ) : (
        <>
          <path
            fill="currentColor"
            d="M0-17a17 17 0 0 0 0 34a8.5 8.5 0 0 0 0-17a8.5 8.5 0 0 1 0-17"
          />
          <circle cy="8" r="2" stroke="none" fill="#fff" />
          <circle cy="-8" r="2" fill="currentColor" />
        </>
      )}
    </svg>
  );
}
export function Birds() {
  return (
    <svg className="birds" viewBox="0 0 180 96" aria-hidden="true">
      <circle fill="#cd583c" cx="115" cy="32" r="26" opacity=".84" />
      {[
        [12, 48, 1],
        [52, 28, 0.67],
        [70, 66, 0.74],
        [128, 77, 0.48],
        [38, 85, 0.45],
      ].map(([x, y, k]) => (
        <path
          key={x}
          transform={"translate(" + x + " " + y + ") scale(" + k + ")"}
          d="M0 0Q8-2 16 4Q21-6 36-9Q22-3 18 7L15 8Q11 2 0 0"
          fill="#264942"
        />
      ))}
    </svg>
  );
}
