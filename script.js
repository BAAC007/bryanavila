"use strict";

const pages = [
  {
    id: "portafolio",
    label: "Portafolio",
    description: "Proyectos",
    href: "#portafolio",
    type: "ringed-planet",
    size: 56,
    color: "#7c8cff",
    speed: 68,
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    description: "Conectemos",
    href: "https://www.linkedin.com/in/bryanavilacastro/",
    type: "planet",
    size: 45,
    color: "#579bff",
    speed: 82,
  },
  {
    id: "github",
    label: "GitHub",
    description: "Repositorios",
    href: "https://github.com/BAAC007",
    type: "moon",
    size: 49,
    color: "#a6b0ff",
    speed: 74,
  },
  {
    id: "email",
    label: "Email",
    description: "Escríbeme",
    href: "mailto:bryavila01@outlook.com",
    type: "comet",
    size: 43,
    color: "#c5a5ff",
    speed: 96,
  },
  {
    id: "curriculum",
    label: "Currículum",
    description: "Descargar PDF",
    href: "cv-bryan-avila.pdf",
    type: "asteroid",
    size: 40,
    color: "#87c6ff",
    speed: 108,
    download: true,
  },
];

const astroTypes = new Set(["planet", "moon", "ringed-planet", "comet", "asteroid"]);
// Five links fit on each orbit; outer rings use staggered phases to keep satellites separated.
const orbitCapacity = 5;
const orbitPhaseFractions = [0, 0.5, 0.25, 0.75, 0.125, 0.625, 0.375, 0.875];
const system = document.querySelector("#solar-system");
const rings = document.querySelector("#orbit-rings");
const orbiters = document.querySelector("#orbiters");
const menuToggle = document.querySelector(".menu-toggle");
const menuPanel = document.querySelector("#site-menu");
const menuList = document.querySelector("#menu-list");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function configureLink(link, page) {
  link.href = page.href;
  link.setAttribute("aria-label", `${page.label}: ${page.description}`);

  if (/^https?:\/\//i.test(page.href)) {
    link.target = "_blank";
    link.rel = "noreferrer";
  }

  if (page.download) {
    link.download = "";
  }
}

function createAstro(page, className) {
  if (!astroTypes.has(page.type)) {
    throw new TypeError(`Tipo de astro no reconocido: ${page.type}`);
  }

  const astro = document.createElement("span");
  astro.className = className;
  astro.classList.add(`astro--${page.type}`);
  astro.style.setProperty("--planet-color", page.color);
  astro.setAttribute("aria-hidden", "true");
  return astro;
}

function renderMenu() {
  const fragment = document.createDocumentFragment();

  pages.forEach((page, index) => {
    const item = document.createElement("li");
    item.className = "menu-item";
    item.style.setProperty("--menu-delay", `${index * 65}ms`);

    const link = document.createElement("a");
    link.className = "menu-link";
    configureLink(link, page);

    const miniAstro = createAstro(page, "mini-astro");
    const copy = document.createElement("span");
    copy.className = "menu-link-copy";

    const label = document.createElement("strong");
    label.textContent = page.label;

    const description = document.createElement("small");
    description.textContent = page.description;
    copy.append(label, description);

    link.append(miniAstro, copy);
    item.append(link);
    fragment.append(item);
  });

  menuList.replaceChildren(fragment);
}

function getSystemLayout() {
  const layerCount = Math.ceil(pages.length / orbitCapacity);
  const mobile = window.matchMedia("(max-width: 700px)").matches;
  if (mobile && layerCount > 4) {
    system.dataset.compact = "true";
  } else {
    delete system.dataset.compact;
  }

  system.style.setProperty("--system-size", `${980 + Math.max(0, layerCount - 1) * 230}px`);

  const currentWidth = system.getBoundingClientRect().width;
  const defaultCoreSize = mobile
    ? Math.min(132, Math.max(100, window.innerWidth * 0.31))
    : 202;
  const coreSize = Math.max(
    mobile ? 80 : 132,
    defaultCoreSize - Math.max(0, layerCount - 1) * (mobile ? 12 : 20),
  );
  const planetScale = mobile
    ? Math.max(0.2, 1 - Math.max(0, layerCount - 1) * 0.16)
    : Math.max(0.4, 1 - Math.max(0, layerCount - 1) * 0.12);
  system.style.setProperty("--core-size", `${coreSize}px`);

  const maxRadius = mobile
    ? Math.max(48, Math.min(126, (currentWidth - 112) / 2))
    : Math.max(120, currentWidth / 2 - 190);

  let firstRadius;
  if (mobile) {
    firstRadius = layerCount === 1
      ? maxRadius
      : Math.max(coreSize / 2 + 28, maxRadius - (layerCount - 1) * 42);
  } else {
    firstRadius = layerCount === 1
      ? Math.min(205, currentWidth * 0.25)
      : Math.max(coreSize / 2 + 36, Math.min(205, maxRadius * 0.58));
  }

  const step = layerCount > 1 ? (maxRadius - firstRadius) / (layerCount - 1) : 0;
  const radiusFor = (layer) => firstRadius + step * layer;
  const ringCount = Math.max(3, layerCount);
  const ringRadii = layerCount === 1
    ? [firstRadius * 0.72, firstRadius * 0.87, firstRadius]
    : Array.from({ length: ringCount }, (_, index) =>
        firstRadius + ((maxRadius - firstRadius) * index) / (ringCount - 1),
      );

  return { layerCount, mobile, planetScale, radiusFor, ringRadii };
}

function renderSystem() {
  const layout = getSystemLayout();
  const fragment = document.createDocumentFragment();
  const ringFragment = document.createDocumentFragment();

  layout.ringRadii.forEach((radius) => {
    const ring = document.createElement("span");
    ring.className = "orbit-ring";
    ring.style.width = `${radius * 2}px`;
    ring.style.height = `${radius * 2}px`;
    ringFragment.append(ring);
  });
  rings.replaceChildren(ringFragment);

  pages.forEach((page, index) => {
    const layer = Math.floor(index / orbitCapacity);
    const slot = index % orbitCapacity;
    const itemsInLayer = Math.min(orbitCapacity, pages.length - layer * orbitCapacity);
    const phase = orbitPhaseFractions[layer % orbitPhaseFractions.length];
    const layerOffset = phase * (360 / itemsInLayer);
    const angle = (slot / itemsInLayer) * 360 + layerOffset;
    const duration = page.speed ?? 72 + layer * 12 + slot * 5;
    const isLeft = Math.cos((angle * Math.PI) / 180) < 0;
    const item = document.createElement("li");
    item.className = "orbiter";
    item.style.setProperty("--orbit-duration", `${duration}s`);
    item.style.setProperty("--start-angle", `${angle}deg`);
    item.style.zIndex = String(10 - layer);

    const link = document.createElement("a");
    link.className = `satellite-link${isLeft ? " side-left" : ""}`;
    configureLink(link, page);
    link.style.setProperty("--orbit-radius", `${layout.radiusFor(layer)}px`);
    link.style.setProperty("--orbit-duration", `${duration}s`);
    link.style.setProperty("--start-angle", `${angle}deg`);

    const sizeLimit = layout.mobile ? Math.min(page.size, layer ? 32 : 40) : page.size;
    const planetSize = Math.max(layout.mobile ? 12 : 16, Math.round(sizeLimit * layout.planetScale));
    link.style.setProperty("--planet-size", `${planetSize}px`);
    const planet = createAstro(page, "astro");

    const label = document.createElement("span");
    label.className = "satellite-label";
    const name = document.createElement("span");
    name.className = "label-name";
    name.textContent = page.label;
    const description = document.createElement("span");
    description.className = "label-description";
    description.textContent = page.description;
    label.append(name, description);

    link.append(planet, label);
    item.append(link);
    fragment.append(item);

    const pauseOrbit = () => {
      item.style.animationPlayState = "paused";
      link.style.animationPlayState = "paused";
    };
    const resumeOrbit = () => {
      if (!link.matches(":hover, :focus-within")) {
        item.style.animationPlayState = "";
        link.style.animationPlayState = "";
      }
    };
    link.addEventListener("pointerenter", pauseOrbit);
    link.addEventListener("pointerleave", resumeOrbit);
    link.addEventListener("focusin", pauseOrbit);
    link.addEventListener("focusout", resumeOrbit);
  });

  orbiters.replaceChildren(fragment);
}

function setMenuOpen(open, returnFocus = false) {
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  menuPanel.hidden = !open;

  if (open) {
    menuList.querySelector("a")?.focus();
  } else if (returnFocus) {
    menuToggle.focus();
  }
}

function createStarfield() {
  const layers = [...document.querySelectorAll(".star-layer")];
  const starCounts = [58, 34, 17];

  layers.forEach((layer, layerIndex) => {
    const fragment = document.createDocumentFragment();
    for (let index = 0; index < starCounts[layerIndex]; index += 1) {
      const star = document.createElement("span");
      star.className = "star";
      star.style.left = `${Math.random() * 98}%`;
      star.style.top = `${Math.random() * 98}%`;
      star.style.setProperty("--star-size", `${layerIndex === 0 ? 1 : layerIndex + Math.random() * 1.5}px`);
      star.style.setProperty("--twinkle-time", `${2.2 + Math.random() * 4.5}s`);
      star.style.setProperty("--twinkle-delay", `${Math.random() * -6}s`);
      fragment.append(star);
    }
    layer.append(fragment);
  });

  return layers;
}

function startParallax(layers) {
  if (reducedMotion.matches || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    return;
  }

  let pointerX = 0;
  let pointerY = 0;
  let animationFrame = 0;
  const updateLayers = () => {
    layers.forEach((layer) => {
      const depth = Number(layer.dataset.depth);
      layer.style.setProperty("--offset-x", `${pointerX * depth}px`);
      layer.style.setProperty("--offset-y", `${pointerY * depth}px`);
    });
    animationFrame = 0;
  };

  document.addEventListener("pointermove", (event) => {
    pointerX = ((event.clientX / window.innerWidth) - 0.5) * 16;
    pointerY = ((event.clientY / window.innerHeight) - 0.5) * 16;
    if (!animationFrame) {
      animationFrame = window.requestAnimationFrame(updateLayers);
    }
  }, { passive: true });

  document.addEventListener("pointerleave", () => {
    pointerX = 0;
    pointerY = 0;
    if (!animationFrame) {
      animationFrame = window.requestAnimationFrame(updateLayers);
    }
  });
}

function startShootingStars() {
  const field = document.querySelector(".shooting-stars");
  let timer;

  function schedule() {
    if (reducedMotion.matches) {
      return;
    }

    timer = window.setTimeout(() => {
      const shootingStar = document.createElement("span");
      shootingStar.className = "shooting-star";
      shootingStar.style.left = `${Math.random() * 100}%`;
      shootingStar.style.top = `${Math.random() * 75}%`;
      shootingStar.style.setProperty("--shoot-angle", `${-55 + Math.random() * 30}deg`);
      shootingStar.style.setProperty("--travel-x", `${-220 - Math.random() * 180}px`);
      shootingStar.style.setProperty("--travel-y", `${90 + Math.random() * 150}px`);
      field.append(shootingStar);
      window.setTimeout(() => shootingStar.remove(), 1300);
      schedule();
    }, 6000 + Math.random() * 6000);
  }

  reducedMotion.addEventListener("change", (event) => {
    window.clearTimeout(timer);
    if (!event.matches) {
      schedule();
    }
  });

  schedule();
}

renderMenu();
renderSystem();
const starLayers = createStarfield();
startParallax(starLayers);
startShootingStars();

menuToggle.addEventListener("click", () => {
  setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
});

menuPanel.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    setMenuOpen(false);
  }
});

document.addEventListener("pointerdown", (event) => {
  if (
    menuToggle.getAttribute("aria-expanded") === "true"
    && !menuPanel.contains(event.target)
    && !menuToggle.contains(event.target)
  ) {
    setMenuOpen(false);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    setMenuOpen(false, true);
  }
});

let resizeFrame = 0;
window.addEventListener("resize", () => {
  if (!resizeFrame) {
    resizeFrame = window.requestAnimationFrame(() => {
      renderSystem();
      resizeFrame = 0;
    });
  }
}, { passive: true });
