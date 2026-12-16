{
  const $ = (id) => document.getElementById(id),
    views = [...document.querySelectorAll("[data-view]")];
  document.documentElement.classList.add("js");

  // Each page opens by the link's #name
  const go = (first) => {
    const name = location.hash.slice(1);
    if (name === "contact") {
      $("contact").scrollIntoView();
      return;
    }
    const v = views.find((x) => x.dataset.view === name) || views[0];
    for (const x of views) x.classList.toggle("on", x === v);
    for (const a of document.querySelectorAll("[data-nav]"))
      a.dataset.nav === (v.dataset.tab || v.dataset.view) ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
    document.title = v.dataset.title;
    if (!first || name) {
      scrollTo(0, 0);
      if (!first) v.querySelector("h1").focus({ preventScroll: true });
    }
  };
  addEventListener("hashchange", () => {
    menu(false);
    go(false);
  });

  // Work tab opens a small menu
  const wb = $("workBtn"),
    wm = $("workMenu"),
    menu = (o) => {
      wm.hidden = !o;
      wb.setAttribute("aria-expanded", o);
    };
  wb.addEventListener("click", () => menu(wm.hidden));
  wm.addEventListener("click", (e) => {
    if (e.target.closest("a")) menu(false);
  });
  addEventListener("click", (e) => {
    if (!e.target.closest(".drop")) menu(false);
  });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !wm.hidden) {
      menu(false);
      wb.focus();
    }
  });
  go(true);

  // Tap an image to see it larger
  const big = $("big");
  for (const b of document.querySelectorAll(".zoom,.zoomer,[data-zoom]"))
    b.addEventListener("click", () => {
      const i = b.dataset.zoom ? $(b.dataset.zoom) : b.querySelector("img");
      $("bigImg").src = i.src;
      $("bigImg").alt = i.alt;
      $("bigImg").style.cssText =
        i.naturalWidth / i.naturalHeight > 2.5
          ? "max-width:none;max-height:none;width:" + (innerWidth < 700 ? "1300px" : "min(1700px,100vw - 32px)")
          : "";
      big.showModal();
    });
  big.addEventListener("click", (e) => {
    if (e.target !== $("bigImg")) big.close();
  });

  // Finch concept: one set of screens draws the prototype, the wireframes and the final gallery
  const dev = $("dev"),
    GOALS = [
      "Drink a glass of water",
      "Step outside for a minute",
      "Text someone back",
      "Stretch for two minutes",
      "Tidy one small thing",
      "Read two pages",
    ];
  const SIZE = [1, 3, 6],
    WORD = ["a little", "some", "plenty"],
    HEAD = ["One small thing", "Three for today", "Your full list"],
    SUB = ["That’s enough for today.", "Pick whichever feels easiest.", "You’ve got room for it."];
  const moon = (h, m) =>
    `<svg class="mo" style="--m:${m}" viewBox="0 0 120 120" aria-hidden="true"><use href="#moon${h ? "H" : "S"}"/></svg><svg class="wm" style="--m:${m}" viewBox="0 0 120 120" aria-hidden="true"><path d="M60 10A50 50 0 1 1 59.9 10ZM25 25L95 95M95 25L25 95" fill="none" stroke="#222" stroke-width="3.5"/></svg>`;
  const tabs = (c) =>
    '<div class="tb">' +
    [
      ["day", "Today"],
      ["explore", "Explore"],
      ["me", "Me"],
    ]
      .map(([k, t]) => `<button type="button" data-v="${k}"${c === k ? ' aria-current="page"' : ""}>${t}</button>`)
      .join("") +
    "</div>";
  const sw = (k, t, s, on) =>
    `<button type="button" role="switch" aria-checked="${on}" data-t="${k}"><span>${t}<small>${s}</small></span><i class="sw2"></i></button>`;
  const tpl = (o) => {
    const d = o.d || new Set(),
      H = (t) => `<h3 tabindex="-1">${t}</h3>`,
      B = (x, t) => `<div class="bd">${x}</div>${t ? tabs(t) : ""}`;
    if (o.v === "in")
      return B(
        moon(0, 108) +
          H("Good morning") +
          '<p>How much energy do you have today?</p><div class="li">' +
          ["A little", "Some", "Plenty"]
            .map(
              (t, i) =>
                `<button type="button" data-l="${i}"${i ? "" : ' class="hot"'}>${t}<em aria-hidden="true">${"●".repeat(i + 1)}</em></button>`,
            )
            .join("") +
          '</div><button type="button" class="txt" data-v="rest">I need a rest day</button>',
      );
    if (o.v === "rest")
      return B(
        moon(0, 132) +
          H("Rest day") +
          '<p>No goals today. Your streak is safe, and so is your moon.</p><div class="li"><button type="button" data-v="breathe"><span>Breathe with me<small>One minute, if it helps</small></span></button></div><button type="button" class="txt" data-v="in">I changed my mind</button>',
      );
    if (o.v === "explore")
      return B(
        H("Explore") +
          '<p>For whenever you feel like it.</p><div class="li"><button type="button" class="hot" data-v="breathe"><span>Breathe<small>One minute</small></span></button>' +
          [
            ["Journeys", "Longer plans, at your pace"],
            ["Friends", "Send some encouragement"],
            ["Shop", "Outfits and furniture"],
            ["Stories", "Where your moon has been"],
          ]
            .map(([a, b]) => `<div class="it"><span>${a}<small>${b}</small></span></div>`)
            .join("") +
          "</div>",
        "explore",
      );
    if (o.v === "breathe")
      return B(
        `<h3 tabindex="-1" data-b>${o.out ? "Breathe out" : "Breathe in"}</h3><p>Follow the circle.</p><div class="br${o.still ? " big" : ""}"></div><div class="li"></div><button type="button" class="hot mid" data-v="${o.from || "explore"}">I’m done</button>`,
      );
    if (o.v === "me")
      return B(
        moon(1, 74) +
          H("Make it yours") +
          '<div class="li">' +
          sw("ask", "Ask about my energy", "Every morning", o.ask !== false) +
          sw("every", "Show my full list", "Every day, no matter what", !!o.every) +
          sw("one", "One message a day", "Never more than that", o.one !== false) +
          "</div>",
        "me",
      );
    if (o.v === "night")
      return B(
        moon(1, 112) +
          H("Your day, together") +
          '<p>Everything from today, once.</p><div class="li">' +
          `<div class="it a"><span>${d.size ? `${d.size} goal${d.size > 1 ? "s" : ""} done` : "You showed up"}</span></div><div class="it"><span>Your moon grew a little</span></div><div class="it"><span>A friend sent a wave</span></div></div><button type="button" class="hot mid" data-v="reset">Good night</button>`,
      );
    const every = o.every || o.all,
      n = every ? 6 : SIZE[o.l],
      c = [...d].filter((i) => i < n).length;
    return B(
      moon(d.size, 82) +
        H(c ? (c >= n ? "That’s everything" : "Nice. That counts.") : o.every ? HEAD[2] : HEAD[o.l]) +
        `<p>${c ? (c >= n ? "You can close the app now." : "No rush on anything else.") : o.every ? "Start anywhere you like." : SUB[o.l]}</p><button type="button" class="chip" data-v="in"><span>Energy: ${WORD[o.l]}. <u>Change</u></span></button><div class="li" style="margin-top:0">` +
        GOALS.slice(0, n)
          .map((g, i) => `<button type="button" data-g="${i}" aria-pressed="${d.has(i)}">${g}<i class="ck"></i></button>`)
          .join("") +
        "</div>" +
        (n < 6 ? `<button type="button" class="txt" data-v="all">Show my other ${6 - n} goals</button>` : ""),
      "day",
    );
  };
  let P, bt;
  const fresh = () => ({ v: "in", l: 0, all: false, d: new Set(), ask: true, every: false, one: true });
  P = fresh();
  const show = (focus) => {
    clearInterval(bt);
    dev.innerHTML = tpl(P);
    if (P.v === "breathe") {
      const c = dev.querySelector(".br"),
        h = dev.querySelector("[data-b]");
      let up = true;
      const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
      requestAnimationFrame(() => requestAnimationFrame(() => c.classList.add("big")));
      bt = setInterval(() => {
        up = !up;
        if (!calm) c.classList.toggle("big", up);
        h.textContent = up ? "Breathe in" : "Breathe out";
      }, 4000);
    }
    if (focus) dev.querySelector("h3").focus({ preventScroll: true });
  };
  dev.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const { l, g, v, t } = b.dataset;
    if (l) {
      P.l = +l;
      P.v = "day";
      P.all = false;
      show(1);
    } else if (g) {
      P.d.has(+g) ? P.d.delete(+g) : P.d.add(+g);
      const y = dev.querySelector(".li").scrollTop;
      show();
      dev.querySelector(".li").scrollTop = y;
      dev.querySelector(`[data-g="${g}"]`).focus({ preventScroll: true });
    } else if (t) {
      P[t] = !P[t];
      show();
      dev.querySelector(`[data-t="${t}"]`).focus({ preventScroll: true });
    } else if (v === "all") {
      P.all = true;
      show(1);
    } else if (v === "reset") {
      P.d = new Set();
      P.all = false;
      P.v = P.ask ? "in" : "day";
      show(1);
    } else if (v) {
      if (v === "breathe") P.from = P.v;
      P.v = v;
      show(1);
    }
  });
  const skin = (w) => {
    dev.classList.toggle("wf", w);
    $("skW").setAttribute("aria-pressed", w);
    $("skF").setAttribute("aria-pressed", !w);
  };
  $("skW").addEventListener("click", () => skin(true));
  $("skF").addEventListener("click", () => skin(false));
  $("toNight").addEventListener("click", () => {
    P.v = "night";
    show();
  });
  $("again").addEventListener("click", () => {
    P = fresh();
    show();
  });
  show();
  const S = (...a) => new Set(a),
    ST = {
      in: { v: "in" },
      little: { v: "day", l: 0 },
      some: { v: "day", l: 1, d: S(0) },
      done: { v: "day", l: 0, d: S(0) },
      plenty: { v: "day", l: 2, d: S(0, 2) },
      explore: { v: "explore" },
      breathe: { v: "breathe", still: 1 },
      night: { v: "night", l: 0, d: S(0) },
      rest: { v: "rest" },
      me: { v: "me" },
    };
  const still = (k, w) => `<div class="dev${w ? " wf" : ""}" inert>${tpl(ST[k])}</div>`;
  for (const c of document.querySelectorAll(".chg [data-s]")) c.innerHTML = still(c.dataset.s);
  const pics = (list, w) =>
    list
      .map(
        ([k, t, x]) =>
          `<figure><div class="mat"><div class="fr">${still(k, w)}</div></div><figcaption><b>${t}</b>${x}</figcaption></figure>`,
      )
      .join("");
  $("wires").innerHTML = pics(
    [
      ["in", "Check in", "One question, big answers, nothing else to look at."],
      ["little", "A little", "One big goal. The rest is a link, not a list."],
      ["plenty", "Plenty", "The full list is still here for people who want it."],
      ["explore", "Explore", "Everything optional, in one place."],
      ["night", "Evening recap", "Rewards arrive together, one time."],
      ["me", "Me", "A way out for anyone who doesn’t want the question."],
    ],
    1,
  );
  $("finals").innerHTML = pics(
    [
      ["in", "Good morning", "How much energy do you have?"],
      ["little", "A little", "One goal, and that’s enough."],
      ["some", "Some", "Three goals, in any order."],
      ["plenty", "Plenty", "The full list, with two done."],
      ["explore", "Explore", "Shops, friends, and journeys wait here."],
      ["breathe", "Breathe", "One minute of slow breathing."],
      ["night", "Evening recap", "Everything you earned, once."],
      ["rest", "Rest day", "No goals, and the streak is safe."],
    ],
    0,
  );
  // contrast is calculated, not typed in
  const lum = (h) => {
      const c = [1, 3, 5]
        .map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
        .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    },
    ratio = (a, b) => {
      const x = lum(a),
        y = lum(b);
      return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
    };
  $("cols").innerHTML = [
    ["Titles", "#fff0f7", "#1c1230"],
    ["Body text", "#d9cdea", "#1c1230"],
    ["Links", "#cdb9ff", "#1c1230"],
    ["Next step", "#000000", "#ffc4dd"],
    ["Done", "#000000", "#cdb9ff"],
    ["Goals", "#fff0f7", "#33245a"],
  ]
    .map(([n, f, b]) => `<i style="background:${b};color:${f}"><span>${n}</span><b>${ratio(f, b).toFixed(1)} to 1</b></i>`)
    .join("");
  for (const b of document.querySelectorAll("[data-j]"))
    b.addEventListener("click", () =>
      $(b.dataset.j).scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }),
    );

  // Copy email
  let t;
  $("copy").addEventListener("click", async () => {
    let msg = "Email copied";
    try {
      await navigator.clipboard.writeText($("mail").textContent);
    } catch {
      msg = "Select the address to copy";
    }
    $("copy").textContent = msg;
    clearTimeout(t);
    t = setTimeout(() => ($("copy").textContent = "Copy email"), 2200);
  });
}
