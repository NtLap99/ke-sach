import React, { useEffect, useState } from "react";
import { Sky } from "./Sky";
import { Spotlight } from "./Spotlight";

// One progress animation advances both the featured book and its scenery.
// Outside the carousel the same clock runs the room's three-part sequence.
const homeScenes = ["birds", "garden", "visitor"];
const roomScenes = ["visitor", "rest", "birds"];
function preferences() {
  const enabled = paper.active();
  return {
    enabled,
    sky: enabled && prefs.sky !== false,
    blocked: document.hidden || !!document.querySelector("dialog[open]"),
  };
}

export function MotionStage({ home, room, feature, children }) {
  const [settings, sync] = useState(preferences);
  const [step, change] = useState(0);
  const [paused, pause] = useState(false);
  const [inView, see] = useState(true);
  const [hover, hovering] = useState(false);
  const [focus, focusing] = useState(false);
  const [busy, interact] = useState(false);
  const { enabled, sky, blocked } = settings;
  const scenes = home ? homeScenes : roomScenes;
  const scene = scenes[step];
  const quiet = paused || blocked || !inView || !enabled;
  const hold = quiet || hover || focus || busy;
  const ambient = !home && room !== null && sky;
  const next = () => change((current) => (current + 1) % scenes.length);

  useEffect(() => {
    const refresh = () => sync(preferences());
    const watch = new MutationObserver(refresh);
    watch.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    document
      .querySelectorAll("dialog")
      .forEach((node) =>
        watch.observe(node, { attributes: true, attributeFilter: ["open"] }),
      );
    document.addEventListener("visibilitychange", refresh);
    const hero = document.getElementById("hero");
    const observer = new IntersectionObserver(([entry]) =>
      see(entry.isIntersecting),
    );
    if (hero) observer.observe(hero);
    let idle;
    function settle() {
      interact(true);
      clearTimeout(idle);
      idle = setTimeout(() => interact(false), 500);
    }
    window.addEventListener("scroll", settle, { passive: true });
    return () => {
      clearTimeout(idle);
      window.removeEventListener("scroll", settle);
      document.removeEventListener("visibilitychange", refresh);
      observer.disconnect();
      watch.disconnect();
    };
  }, []);

  const progress = enabled && (home || ambient) && (
    <i
      key={step}
      className="scene-clock"
      aria-hidden="true"
      onAnimationEnd={next}
    />
  );
  return (
    <div
      className={home ? "motion-stage home-stage" : "motion-stage"}
      data-scene={scene}
      data-hold={hold}
      data-quiet={quiet}
      onPointerOver={(e) => {
        if (e.pointerType === "mouse")
          hovering(
            !!e.target.closest(
              home
                ? "#hero .actions, .rail"
                : ".card, .section-link, .why-links, .ant-select, .topic-bar",
            ),
          );
      }}
      onPointerLeave={() => hovering(false)}
      onFocus={(e) => focusing(e.target.matches(":focus-visible"))}
      onBlur={() => focusing(false)}
    >
      {ambient && (
        <Sky room={room} scene={scene} active={!hold} blocked={blocked} />
      )}
      {home ? (
        <Spotlight
          slide={step}
          change={change}
          paused={paused}
          pause={pause}
          enabled={enabled}
          sky={sky}
          progress={progress}
          scene={scene}
        >
          {feature}
        </Spotlight>
      ) : (
        progress
      )}
      {children}
    </div>
  );
}
