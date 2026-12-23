import React, { useRef, useEffect } from "react";

// The two wings pivot independently around the shoulder.
function Bird({ gold = false }) {
  return (
    <svg
      viewBox="0 0 112 96"
      fill="none"
      style={{
        "--plume": gold ? "#ffb136" : "#36b4e1",
        "--shade": gold ? "#dc6024" : "#1466a5",
        "--tip": gold ? "#ffe695" : "#a7f6fc",
      }}
    >
      <g strokeLinejoin="round" strokeLinecap="round">
        <path
          className="far-wing"
          d="M53 54Q74 40 66 7Q49 16 44 39Z"
          fill="var(--shade)"
        />
        <path d="M44 53L4 42Q7 51 19 56L5 67Q26 67 44 59" fill="var(--shade)" />
        <path d="M91 41Q103 41 110 48L90 53" fill="#f58525" />
        <path d="M90 41Q103 41 110 48L91 47" fill="#ffe275" />
        <path
          d="M23 54Q40 55 55 39C70 17 100 27 95 50C90 76 46 76 23 54"
          fill="var(--plume)"
        />
        <path
          d="M36 63Q57 64 68 52Q79 42 95 49C91 70 60 78 36 63"
          fill="#fff4d3"
        />
        <path d="M61 37Q66 23 80 25L74 30Q64 33 61 37" fill="var(--plume)" />
        <circle cx="83" cy="41" r="5.5" fill="#222944" />
        <circle cx="84.5" cy="39" r="2" fill="white" />
        <ellipse cx="74" cy="50" rx="5" ry="3" fill="#ff9580" />
        <g className="near-wing">
          <path
            d="M62 53Q52 19 13 7Q13 18 20 24L14 22Q17 32 24 35L18 34Q26 56 48 59Q58 60 62 53"
            fill="var(--shade)"
          />
          <path
            d="M61 52Q48 22 13 7Q13 18 27 27L17 24Q29 42 46 45L30 42Q41 56 61 52"
            fill="var(--plume)"
          />
          <path d="M18 13Q40 22 52 38Q28 25 18 13" fill="var(--tip)" />
        </g>
      </g>
    </svg>
  );
}

function Traveller({ room }) {
  if (room === 1)
    return (
      <svg viewBox="0 0 120 150">
        <path
          className="kite-string"
          d="M12 134Q36 146 44 115T79 79"
          fill="none"
          stroke="#9b5739"
          strokeWidth="2"
        />
        <path d="M80 86L34 34L82 5L115 40Z" fill="#ffb32e" />
        <path d="M80 86L76 37L115 40M34 34L82 5L76 37" fill="#ff6352" />
        <path
          d="M80 86L76 37L82 5M34 34L115 40"
          fill="none"
          stroke="#fff3cc"
          strokeWidth="2"
        />
        <path d="M44 91L64 112L68 94L41 111Z" fill="#14af94" />
        <path d="M23 117L43 135L45 119L22 134Z" fill="#f76747" />
      </svg>
    );
  if (room === 2)
    return (
      <svg viewBox="0 0 110 138">
        <path
          d="M34 90L44 116H66L76 90"
          fill="none"
          stroke="#714838"
          strokeWidth="3"
        />
        <path d="M37 97C-26 34 23 4 55 4S135 34 73 97Z" fill="#149f9c" />
        <path d="M42 97C0 38 30 4 55 4S110 38 68 97Z" fill="#ffdf86" />
        <path d="M51 97C30 29 47 4 55 4S80 29 59 97Z" fill="#f96956" />
        <path d="M35 93H75L70 101H40Z" fill="#965238" />
        <g className="basket">
          <path d="M38 114H72L66 133H44Z" fill="#cb7337" />
          <rect x="36" y="111" width="38" height="7" rx="3" fill="#fcb740" />
        </g>
      </svg>
    );
  if (room === 3)
    return (
      <svg viewBox="0 0 115 92">
        <g transform="rotate(-17 60 46)">
          <path
            className="thrust"
            d="M42 32Q24 26 2 44L15 45L6 53Q21 63 42 51"
            fill="#ffae29"
          />
          <path d="M45 36L16 44L45 49" fill="#fff2a9" />
          <path
            d="M67 28Q44 6 24 16L35 35V54L23 74Q44 82 68 60"
            fill="#6853c6"
          />
          <path
            d="M35 33Q76 4 111 44Q81 81 35 56Z"
            fill="#fff5d9"
            stroke="#dc8c5f"
            strokeWidth="2"
          />
          <path d="M92 28Q105 35 111 44L92 60Q86 43 92 28" fill="#ff784e" />
          <circle
            cx="70"
            cy="44"
            r="11"
            fill="#6bd6f3"
            stroke="#475693"
            strokeWidth="4"
          />
          <path d="M63 44L70 37" stroke="white" strokeWidth="3" />
          <path d="M54 44L24 39L19 48Z" fill="#ff774d" />
        </g>
      </svg>
    );
  return (
    <svg viewBox="0 0 130 82">
      <path
        d="M0 65Q30 90 43 62T22 50Q18 64 56 49"
        fill="none"
        stroke="#269b91"
        strokeWidth="2.5"
        strokeDasharray="5 5"
      />
      <path
        d="M39 31L126 5L91 67L71 50L60 63L57 42Z"
        fill="#65cfbc"
        stroke="#13776e"
        strokeWidth="1.5"
      />
      <path d="M57 42L126 5L67 47L60 63" fill="#147d83" />
      <path d="M67 47L126 5L91 67" fill="#ffe3a3" />
    </svg>
  );
}

export function Sky({ room, scene, active, blocked }) {
  const layer = useRef(null);
  useEffect(() => {
    if (!active || scene === "rest" || scene === "garden") return;
    const root = layer.current;
    const flyers = [...root.children];
    // Sample only the moving silhouettes, keeping text and controls legible.

    function fadeOverText() {
      const targets = flyers.map((el) => {
        const r = el.getBoundingClientRect();
        if (
          r.right < 0 ||
          r.left > innerWidth ||
          r.bottom < 0 ||
          r.top > innerHeight
        )
          return false;
        return [0.18, 0.5, 0.82].some((fraction) => {
          const hit = document.elementFromPoint(
            r.left + r.width * fraction,
            r.top + r.height * 0.52,
          );
          return hit?.closest(
            "header,.chapter h1,.chapter p,.eyebrow,.actions,.rail,.section-link span,.heading,.card-title,.meta,.bookname,.ant-select,.pill,.round,.quicklisten,.puzzle,.resume,.topic-bar,.why-links strong,#scienceNote",
          );
        });
      });
      flyers.forEach((el, i) => el.classList.toggle("passing", targets[i]));
    }
    fadeOverText();
    const timer = setInterval(fadeOverText, 120);
    return () => clearInterval(timer);
  }, [scene, active]);
  return (
    <div
      ref={layer}
      className="story-sky"
      aria-hidden="true"
      data-blocked={blocked}
    >
      {scene === "birds" && (
        <>
          <div className="flier leader">
            <Bird />
          </div>
          <div className="flier fledgling">
            <Bird gold />
          </div>
        </>
      )}
      {scene === "visitor" && (
        <div className="flier visitor">
          <Traveller room={room} />
        </div>
      )}
    </div>
  );
}

// The hero has its own flight paths, independent of the carousel timer.
export function StoryFlight() {
  return (
    <div className="story-flight" aria-hidden="true">
      <div className="flight-track bluebird">
        <Bird />
      </div>
      <div className="flight-track sunbird">
        <Bird gold />
      </div>
      <div className="flight-track paper-plane">
        <Traveller room={0} />
      </div>
      <div className="flight-track high-balloon">
        <Traveller room={2} />
      </div>
      <svg
        className="distant-birds"
        viewBox="0 0 140 54"
        fill="none"
        stroke="#275772"
        strokeWidth="2.7"
        strokeLinecap="round"
      >
        <path d="M3 25Q16 21 23 33Q29 19 39 17" />
        <path d="M49 10Q62 9 69 18Q78 6 90 7" />
        <path d="M82 40Q90 36 99 45Q104 34 118 34" />
      </svg>
    </div>
  );
}
