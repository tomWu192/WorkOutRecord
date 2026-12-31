function Plate({ x, r, w }: { x: number; r: number; w: number }) {
  const a = r * 0.59;
  return (
    <g transform={`translate(${x})`}>
      <path
        d={`M0 ${-r} h${w} a${a} ${r} 0 0 1 0 ${2 * r} H0Z`}
        fill="url(#rubber)"
        stroke="#111d39"
      />
      <ellipse rx={a} ry={r} fill="url(#edge)" />
      <ellipse rx={a - 1.6} ry={r - 2} fill="url(#face)" />
      <ellipse
        rx={a * 0.82}
        ry={r * 0.82}
        stroke="#090f20"
        strokeWidth="2"
        fill="none"
      />
    </g>
  );
}
export function Dumbbell() {
  return (
    <svg className="bell" viewBox="0 0 480 300" aria-hidden>
      <defs>
        {Object.entries({
          rubber: [
            "#0f2040",
            "#6983ae",
            "#2f4266",
            "#1d2a43",
            "#152038",
            "#0a1122",
            "#050a17",
            "#192848",
            "#405a8d",
          ],
          edge: ["#c6e4ff", "#58709a", "#15223b", "#23365a", "#59759b"],
          face: ["#3d5378", "#202f4a", "#111c32", "#0b1122"],
          steel: [
            "#191e31",
            "#ddeaff",
            "#ffffff",
            "#687897",
            "#283859",
            "#879abc",
            "#e6f4ff",
            "#667fa6",
            "#162039",
          ],
        }).map(([id, colors]) => (
          <linearGradient key={id} id={id} x2={id === "face" ? 1 : 0} y2="1">
            {colors.map((color, i) => (
              <stop
                key={i}
                offset={i / (colors.length - 1)}
                stopColor={color}
              />
            ))}
          </linearGradient>
        ))}
        <pattern id="grip" width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M0 0L4 4M4 0L0 4" stroke="#020c24" strokeWidth=".7" />
        </pattern>
      </defs>
      <g transform="translate(240 150) rotate(-21) skewX(-9)">
        <Plate x={154} w={28} r={72} />
        <Plate x={120} w={32} r={84} />
        <Plate x={88} w={30} r={87} />
        <Plate x={76} w={10} r={43} />
        <rect x="-104" y="-16" width="196" height="32" fill="url(#steel)" />
        <rect x="-75" y="-16" width="139" height="32" fill="url(#grip)" />
        <Plate x={-117} w={28} r={91} />
        <Plate x={-153} w={34} r={94} />
        <Plate x={-186} w={31} r={83} />
        <g transform="translate(-186) scale(.6 1)">
          <circle
            r="64"
            stroke="url(#edge)"
            fill="url(#face)"
            strokeWidth="3"
          />
          <circle r="24" fill="url(#steel)" />
          <circle r="18" fill="url(#face)" />
          <circle r="10" fill="#070d1d" />
          <g
            textAnchor="middle"
            fontWeight="900"
            fontFamily="Arial"
            fill="#e0eaff"
          >
            <text y="-31" fontSize="26">
              20
            </text>
            <text y="49" fontSize="21">
              KG
            </text>
          </g>
        </g>
      </g>
    </svg>
  );
}
