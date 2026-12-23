import React, { useRef } from "react";

import { StoryFlight } from "./Sky";

function Fireflies() {
  return (
    <div className="wildlife" aria-hidden="true">
      <svg className="flight" viewBox="0 0 175 88" fill="none">
        <path
          d="M4 79Q54 92 74 64C97 29 48 43 64 61S125 63 143 29"
          stroke="#fff"
          strokeLinecap="round"
          strokeWidth="2.5"
          strokeDasharray="4 7"
        />
        <g transform="translate(144 28) rotate(22)">
          {[1, -1].map((side) => (
            <g key={side} transform={"scale(" + side + " 1)"}>
              <g className="wing" stroke="#923b22" strokeWidth="1.7">
                <path
                  d="M0 0Q18-32 22-16Q24-4 12 1Q21 15 9 15Q2 14 0 0"
                  fill="#ff912d"
                />
                <path
                  d="M5-2Q17-18 17-10Q16-5 5-2"
                  fill="#ffe58d"
                  stroke="none"
                />
                <circle cx="10" cy="8" r="3" fill="#ffe58d" stroke="none" />
              </g>
              <path d="M0-2Q0-9 5-12" stroke="#522d24" strokeWidth="1.5" />
            </g>
          ))}
          <ellipse cy="2" rx="2.4" ry="9" fill="#592b28" />
        </g>
      </svg>
      {[
        [8, 68],
        [22, 38],
        [37, 80],
        [48, 17],
        [61, 60],
        [84, 18],
        [94, 44],
        [29, 88],
      ].map(([x, y], i) => (
        <i
          key={x}
          style={{
            left: x + "%",
            top: y + "%",
            animationDelay: -i * 0.61 + "s",
          }}
        />
      ))}
    </div>
  );
}

export function Spotlight({
  children,
  slide,
  change,
  paused,
  pause,
  enabled,
  sky,
  progress,
  scene,
}) {
  const touch = useRef(null);
  const count = highlights.length;
  const move = (d) => change((i) => (i + d + count) % count);
  function swipe(e) {
    const start = touch.current;
    if (!start) return;
    const end = e.changedTouches[0],
      dx = end.clientX - start.clientX;
    if (
      Math.abs(dx) > Math.max(44, Math.abs(end.clientY - start.clientY) * 1.4)
    )
      move(dx < 0 ? 1 : -1);
    touch.current = null;
  }
  return (
    <section
      id="hero"
      aria-label="Sách nổi bật"
      aria-roledescription="Trình chiếu"
      style={{ "--tint": highlights[slide][2] }}
      data-slide={slide}
      onTouchStart={(e) =>
        (touch.current =
          e.touches.length === 1 && !e.target.closest("button")
            ? e.touches[0]
            : null)
      }
      onTouchEnd={swipe}
      onTouchCancel={() => (touch.current = null)}
      onKeyDown={(e) => {
        if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
          e.preventDefault();
          move(e.key === "ArrowLeft" ? -1 : 1);
        }
      }}
    >
      {highlights.map(([id, , tint, art], i) => (
        <div
          key={id}
          className={"panorama " + (i === slide ? "current" : "")}
          style={{ "--sky": tint }}
          aria-hidden="true"
        >
          <img alt="" src={"art/" + art + ".jpg"} />
        </div>
      ))}
      {sky && <StoryFlight />}
      {sky && scene === "garden" && <Fireflies />}
      <div className="hero-content wrap">
        {children(slide)}
        <div className="rail">
          {enabled && (
            <button
              className="playback"
              aria-label={
                paused ? "Tiếp tục chuyển động" : "Tạm dừng chuyển động"
              }
              onClick={() => pause(!paused)}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  d={paused ? "M4 2L14 8L4 14Z" : "M3 2h4v12H3zM9 2h4v12H9z"}
                />
              </svg>
            </button>
          )}
          <button aria-label="Sách trước" onClick={() => move(-1)}>
            ‹
          </button>
          {highlights.map(([id], i) => (
            <button
              className="waypoint"
              key={id}
              aria-label={bookById(id).title}
              aria-current={slide === i}
              onClick={() => change(i)}
            >
              <span>{slide === i && progress}</span>
            </button>
          ))}
          <button aria-label="Sách sau" onClick={() => move(1)}>
            ›
          </button>
        </div>
      </div>
      <svg
        className="shoreline"
        viewBox="0 0 1440 40"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 8C265 58 468 -9 745 20S1163 5 1440 15V40H0Z"
          fill="var(--paper)"
        />
      </svg>
    </section>
  );
}
