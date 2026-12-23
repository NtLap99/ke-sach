import React from "react";

function Cloud({ x, y, size = 1 }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${size})`}
      d="M0 0Q-4-13 13-14C14-40 49-38 49-19Q67-21 69-9Q84-9 82 0Z"
      fill="#fff"
      opacity=".8"
    />
  );
}
function Hills({ sunset }) {
  return (
    <>
      <circle
        cx={sunset ? 68 : 235}
        cy={sunset ? 53 : 37}
        r={sunset ? 34 : 23}
        fill="#fff6ab"
      />
      <Cloud x={-9} y={sunset ? 80 : 45} size={1.2} />
      <Cloud x={210} y={62} size={0.78} />
      <Cloud x={264} y={80} size={0.75} />
      <path
        d="M0 96Q48 53 101 99T201 96T320 84V175H0"
        fill={sunset ? "#f59c61" : "#96cca0"}
      />
      <path
        d="M0 78Q56 80 142 130Q241 72 320 97V175H0"
        fill={sunset ? "#d87954" : "#5bba88"}
      />
      <path
        d="M0 99Q98 131 166 121T320 113V175H0"
        fill={sunset ? "#efb932" : "#b1da60"}
      />
      <path
        d="M0 104Q112 110 162 155Q229 108 320 126V175H0"
        fill={sunset ? "#90b954" : "#63b963"}
      />
      {sunset ? (
        <g fill="#954829">
          <path d="M245 85h37v26h-37zM240 70q25 7 48 0l-8 10h-33zM259 36h6v38h-6z" />
          <path d="M248 53h29v30h-29zM239 61q16-8 23-20 9 14 24 20l-24-3zM232 83q19-3 31-15 17 14 33 15l-30 5z" />
          <path fill="#ffd77b" d="M256 110V98a7 7 0 0 1 14 0v12z" />
        </g>
      ) : (
        [20, 42, 256, 281].map((x, i) => (
          <g key={x} transform={`translate(${x} ${128 - i * 3})`}>
            <path d="M0 0V-49" stroke="#a56b36" strokeWidth="4" />
            <ellipse
              cy={-26}
              rx="14"
              ry={i % 2 ? 23 : 33}
              fill={i % 2 ? "#258764" : "#369963"}
            />
            <ellipse
              cx="-4"
              cy="-33"
              rx="5"
              ry="13"
              fill="#a8df72"
              opacity=".55"
            />
          </g>
        ))
      )}
      {[18, 52, 85, 249, 271, 295].map((x, i) => (
        <g key={x} transform={`translate(${x} ${129 + (i % 3) * 6})`}>
          <path d="M0 12V0" stroke="#428251" strokeWidth="2" />
          <circle r={i % 2 ? 4 : 3} fill={i % 2 ? "#ffb845" : "white"} />
        </g>
      ))}
    </>
  );
}
function Forest() {
  return (
    <>
      <circle cx="155" cy="102" r="85" fill="#fffaba" opacity=".52" />
      <path d="M0 50Q45 24 115 117T310 60V165H0" fill="#4cc09c" />
      {[0, 1].map((side) => (
        <g
          key={side}
          transform={side ? "translate(300 0) scale(-1 1)" : undefined}
        >
          <path d="M1 150Q4 60 65 26Q76 103 1 150" fill="#20906b" />
          <path d="M1 150Q36 65 102 69Q74 127 1 150" fill="#87d34f" />
          <path
            d="M0 151Q35 94 79 84M4 143Q29 84 52 54"
            fill="none"
            stroke="#d7ff96"
            strokeWidth="3"
            opacity=".55"
          />
          <path
            d="M1 160Q34 108 118 118Q98 147 55 157M0 130Q38 66 0 23"
            fill="#117b60"
          />
          <path d="M0 149Q66 147 79 170H0" fill="#60ac46" />
          <circle cx="58" cy="120" r="7" fill="#ff8b49" />
          <circle cx="68" cy="127" r="5" fill="#ffce5e" />
        </g>
      ))}
      <Cloud x={214} y={43} size={0.74} />
    </>
  );
}
function Galaxy() {
  return (
    <>
      <ellipse
        cx="156"
        cy="121"
        rx="185"
        ry="52"
        fill="none"
        stroke="#b9b8ff"
        strokeWidth="1.4"
        strokeDasharray="5 7"
        transform="rotate(-18 156 121)"
      />
      <g transform="translate(248 89) rotate(-22)">
        <circle r="23" fill="#9c89f0" />
        <path
          d="M-21-6Q-56-3-32 3T32 3Q51-4 21-6"
          fill="none"
          stroke="#ffc895"
          strokeWidth="5"
        />
      </g>
      <circle cx="40" cy="114" r="10" fill="#6ecfe6" />
      {[
        [23, 49],
        [70, 28],
        [281, 26],
        [227, 39],
        [92, 109],
        [199, 116],
        [41, 83],
        [275, 137],
      ].map(([x, y], i) => (
        <path
          key={x}
          transform={`translate(${x} ${y}) scale(${i % 2 ? 0.55 : 1})`}
          d="M0-8Q1 0 7 0Q0 1 0 8Q-1 0-7 0Q0-1 0-8"
          fill={i % 2 ? "white" : "#ffe891"}
        />
      ))}
    </>
  );
}

export function RoomScene({ room }) {
  return (
    <svg
      className="landscape"
      aria-hidden="true"
      viewBox="0 0 300 160"
      preserveAspectRatio="xMidYMax slice"
    >
      {room === 1 ? (
        <Forest />
      ) : room === 2 ? (
        <Galaxy />
      ) : (
        <Hills sunset={room === 3} />
      )}
    </svg>
  );
}
