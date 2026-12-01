const navbar = document.getElementById("navbar");
const navLinks = document.getElementById("navLinks");
const hamburger = document.getElementById("hamburger");

const capabilityCopy = {
  odoo: ["Odoo at the core", "Custom modules and ERP workflows shaped around business needs."],
  integrations: ["Connected systems", "APIs and integrations help information move across business tools."],
  data: ["Data & migration", "Version upgrades and migrations help systems evolve with care."],
  growth: ["Digital growth", "I work with a specialist team across digital marketing and SEO."]
};
const capabilityNodes = {
  odoo: [0, 1, 2, 3, 10],
  integrations: [3, 4, 5, 10],
  data: [0, 1, 7, 8, 9],
  growth: [4, 5, 6, 7]
};
const capabilityButtons = document.querySelectorAll(".network-control");
const networkTitle = document.getElementById("networkTitle");
const networkDescription = document.getElementById("networkDescription");

capabilityButtons.forEach((button) => button.addEventListener("click", () => {
  const key = button.dataset.node;
  if (!capabilityCopy[key]) return;
  networkTitle.textContent = capabilityCopy[key][0];
  networkDescription.textContent = capabilityCopy[key][1];
  capabilityButtons.forEach((control) => {
    const active = control === button;
    control.classList.toggle("active", active);
    control.setAttribute("aria-pressed", String(active));
  });
  const selected = new Set(capabilityNodes[key]);
  document.querySelectorAll(".network-fallback-nodes circle").forEach((node) => {
    node.classList.toggle("selected", selected.has(Number(node.dataset.nodeIndex)));
  });
  document.dispatchEvent(new CustomEvent("portfolio:capability", { detail: { key } }));
}));

const onScroll = () => {
  navbar.classList.toggle("scrolled", window.scrollY > 12);
};

const toggleMenu = () => {
  navLinks.classList.toggle("open");
  hamburger.classList.toggle("open");
};

hamburger.addEventListener("click", toggleMenu);

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    hamburger.classList.remove("open");
  });
});

const sections = Array.from(document.querySelectorAll("section[id]"));
const navAnchors = Array.from(navLinks.querySelectorAll("a"));

const highlightNav = () => {
  const scrolled = window.scrollY + navbar.offsetHeight + 80;
  let currentId = sections[0] ? sections[0].id : null;

  sections.forEach((section) => {
    if (scrolled >= section.offsetTop) {
      currentId = section.id;
    }
  });

  const bottom = window.innerHeight + window.scrollY >= document.body.offsetHeight - 4;
  if (bottom) {
    currentId = sections[sections.length - 1].id;
  }

  navAnchors.forEach((anchor) => {
    anchor.classList.toggle("active", anchor.getAttribute("href") === `#${currentId}`);
  });
};

const revealOnScroll = () => {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );

  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
};

onScroll();
revealOnScroll();

let ticking = false;
window.addEventListener("scroll", () => {
  if (!ticking) {
    requestAnimationFrame(() => {
      onScroll();
      highlightNav();
      ticking = false;
    });
    ticking = true;
  }
}, { passive: true });

window.addEventListener("resize", highlightNav, { passive: true });
