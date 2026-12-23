// The live spread always holds the current page. Turning leaves are temporary,
// inert copies so a second turn can safely interrupt the first one.
const paper = (() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const narrow = matchMedia("(max-width: 760px)");
  let motion = [],
    timer;
  const active = () => prefs.motion !== false && !reduced.matches;
  function clean() {
    clearTimeout(timer);
    for (const animation of motion) animation.cancel();
    motion = [];
    document.querySelectorAll(".turn-layer").forEach((el) => el.remove());
    reader.classList.remove("turning");
  }
  function animate(node, frames, duration, extra = {}) {
    motion.push(
      node.animate(frames, {
        duration,
        easing: "cubic-bezier(.33,.06,.2,1)",
        fill: "both",
        ...extra,
      }),
    );
  }
  function layer(parent, name, child) {
    const e = document.createElement("div");
    e.className = name;
    if (child) e.append(child);
    parent.append(e);
    return e;
  }
  function duplicate(element) {
    const copy = element.cloneNode(true);
    copy
      .querySelectorAll("[aria-live]")
      .forEach((node) => node.removeAttribute("aria-live"));
    return copy;
  }
  function duration(opening = false) {
    if (!active() || prefs.flip === "off") return 0;
    const single = narrow.matches || prefs.layout !== "book";
    const base =
      prefs.flip === "paper"
        ? opening
          ? 930
          : single
            ? 480
            : 650
        : prefs.flip === "cube"
          ? 540
          : 390;
    return Math.round(
      base * ({ slow: 1.6, normal: 1, fast: 0.58 }[prefs.pace] || 1),
    );
  }
  function render(html, dir, id, host = reader.querySelector(".reader-body")) {
    clean();
    const old = host.querySelector(".spread");
    const saved = old?.querySelector(".text")?.scrollTop || 0;
    const scroll = old?.scrollTop || 0;
    host.replaceChildren();
    host.insertAdjacentHTML("afterbegin", html);
    host.scrollTop = 0;
    const next = host.firstElementChild;
    const opening = !old;
    const time = duration(opening);
    if (!time || !next.animate) return;
    const single =
      prefs.layout !== "book" || (host.id !== "demo" && narrow.matches);
    const forward = dir > 0 || opening;
    if (prefs.flip !== "paper") {
      const sign = forward ? 1 : -1;
      const cube = prefs.flip === "cube";
      const vertical = prefs.flip === "vertical";
      const fade = prefs.flip === "fade";
      function frame(amount) {
        const x = sign * amount;
        if (fade) return { opacity: 1 - Math.abs(x) };
        if (cube)
          return {
            transform:
              "perspective(1500px) translateX(" +
              x * 100 +
              "%) rotateY(" +
              x * 90 +
              "deg)",
            opacity: 1 - 0.5 * Math.abs(x),
          };
        return {
          transform:
            "translate" + (vertical ? "Y" : "X") + "(" + x * 100 + "%)",
        };
      }
      if (old) {
        old.classList.add("turn-layer", "depart");
        old.inert = true;
        old.setAttribute("aria-hidden", "true");
        host.append(old);
        old.scrollTop = scroll;
        old.querySelector(".text").scrollTop = saved;
        if (cube)
          old.style.transformOrigin = forward ? "right center" : "left center";
        animate(old, [frame(0), frame(-1)], time);
      }
      if (cube)
        next.style.transformOrigin = forward ? "left center" : "right center";
      animate(next, [frame(1), frame(0)], time);
      timer = setTimeout(clean, time + 12);
      return;
    }
    const overlay = layer(host, "turn-layer" + (single ? " turn-single" : ""));
    overlay.inert = true;
    overlay.setAttribute("aria-hidden", "true");
    const face = (side) => duplicate(next.querySelector(side));
    const before = (side) => duplicate(old.querySelector(side));
    if (!single && !opening) {
      const fixed = layer(
        overlay,
        "still " + (forward ? "left-side" : "right-side"),
        before(forward ? ".scene" : ".text"),
      );
      if (!forward) fixed.firstChild.scrollTop = saved;
    }
    const leaf = layer(overlay, "leaf " + (forward ? "forward" : "backward"));
    const front = layer(leaf, "paper-face front");
    const back = layer(leaf, "paper-face reverse");
    if (opening) {
      front.classList.add("binding");
      const cover = layer(front, "jacket");
      cover.style.backgroundImage = 'url("' + coverURL(id) + '")';
      animate(
        next,
        [
          { opacity: 0, transform: "scale(.86)" },
          { opacity: 1, transform: "scale(1)", offset: 0.57 },
          { opacity: 1 },
        ],
        time,
      );
    } else if (single) {
      front.append(duplicate(forward ? old : next));
      if (forward) front.firstChild.scrollTop = scroll;
    } else {
      front.append(before(forward ? ".text" : ".scene"));
      if (forward) front.firstChild.scrollTop = saved;
    }
    if (!single) back.append(face(forward ? ".scene" : ".text"));
    const shade = layer(leaf, "fold-shadow");
    const cast = layer(
      overlay,
      "cast " + (forward ? "right-side" : "left-side"),
    );
    const turn = forward ? -1 : 1;
    if (single) {
      animate(
        leaf,
        [
          { transform: "rotateY(0deg)" },
          { transform: "rotateY(-60deg) translateZ(9px)", offset: 0.55 },
          { transform: "rotateY(-105deg)" },
        ],
        time,
        { direction: forward ? "normal" : "reverse" },
      );
      if (!forward) {
        const prior = layer(overlay, "still phone-under", duplicate(old));
        overlay.prepend(prior);
        prior.firstChild.scrollTop = scroll;
      }
    } else {
      animate(
        leaf,
        [
          {
            transform:
              (opening ? "translateX(-50%) scale(.85) " : "") + "rotateY(0deg)",
          },
          {
            transform:
              "translateX(0) rotateY(" +
              turn * 72 +
              "deg) rotateZ(" +
              turn * 1.3 +
              "deg)",
            offset: 0.43,
          },
          {
            transform:
              "rotateY(" + turn * 155 + "deg) rotateZ(" + turn * 0.4 + "deg)",
            offset: 0.82,
          },
          { transform: "rotateY(" + turn * 180 + "deg)" },
        ],
        time,
      );
    }
    animate(
      shade,
      [{ opacity: 0 }, { opacity: 0.48, offset: 0.49 }, { opacity: 0 }],
      time,
    );
    animate(
      cast,
      [{ opacity: 0 }, { opacity: 0.25, offset: 0.4 }, { opacity: 0 }],
      time,
    );
    reader.classList.add("turning");
    timer = setTimeout(clean, time + 12);
  }
  function refresh() {
    clean();
    document.documentElement.classList.toggle("no-motion", !active());
    reader.dataset.mode = prefs.mode || "day";
    reader.dataset.layout = prefs.layout || "book";
    document.documentElement.classList.toggle(
      "still-art",
      prefs.scenery === false,
    );
    const toggle = document.querySelector("#motion");
    if (toggle) {
      toggle.checked = active();
      toggle.disabled = reduced.matches;
    }
  }
  narrow.addEventListener("change", clean);
  reduced.addEventListener("change", refresh);
  return { render, clean, refresh, active, duration };
})();

function coverURL(id) {
  return bookById(id).cover;
}
function artURL(id, index) {
  if (!artwork[id]) return coverURL(id);
  const code = artwork[id]?.[index] || "cover";
  return (
    "art/" +
    (code === "cover"
      ? id
      : code === "page"
        ? "page" + id
        : code === "hero"
          ? "hero"
          : "scenes/" + code) +
    ".jpg"
  );
}
function scene(b, index, end) {
  const url = artURL(b.id, end ? 0 : index);
  const cover = url === "art/" + b.id + ".jpg";
  const theme = [
    2, 10, 13, 24, 25, 26, 27, 35, 48, 49, 50, 51, 52, 53, 70,
  ].includes(b.id)
    ? "stars"
    : [4, 5, 14, 28, 29, 30, 31, 37, 38, 39, 61, 67, 72, 73].includes(b.id)
      ? "water"
      : [12, 33, 34].includes(b.id)
        ? "rain"
        : [7, 18, 32, 59, 60, 63, 66].includes(b.id)
          ? "sunlight"
          : b.id === 15
            ? "embers"
            : "garden";
  const specs = Array.from({ length: 14 }, (_, i) => {
    const pos = [
      [8, 72],
      [77, 11],
      [94, 54],
      [14, 19],
      [84, 79],
      [34, 93],
      [59, 6],
    ][i % 7];
    return (
      '<i style="--x:' +
      (i < 7 ? pos[0] : 100 - pos[0]) +
      "%;--y:" +
      pos[1] +
      "%;--z:" +
      (12 + 9 * i) +
      "px;--delay:-" +
      i * 1.37 +
      "s;--d:" +
      (6 + (i % 3) * 4) +
      'px"></i>'
    );
  }).join("");
  return (
    '<div class="scene ' +
    theme +
    '"><button class="art-frame ' +
    (cover && b.id < 13 ? "jacket-size" : "") +
    '" data-enlarge aria-label="Phóng to tranh minh họa"><img src="' +
    url +
    '" alt="' +
    b.title +
    " · " +
    (end ? "Đọc xong" : "Trang " + (index + 1)) +
    '" class="' +
    (url === "art/hero.jpg" ? "panorama" : "") +
    '"><span class="atmosphere" aria-hidden="true">' +
    specs +
    '</span><span class="zoom">' +
    icon("expand") +
    "</span></button></div>"
  );
}
