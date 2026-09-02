import "./style.css";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import Lenis from "@studio-freight/lenis";
import { initBackgroundScene, initDeskScene, initAboutScene } from "./scene.js";
import * as THREE from "three";

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

// Loader: cycle the name through different scripts while the
// page (and its 3D assets) are loading.
const loaderNames = [
  "AKSHIT",
  "アクシット",
  "अक्षित",
  "AKSHIT",
];
let loaderIndex = 0;
let loaderInterval = null;
const loaderNameEl = document.getElementById("loader-name");

function cycleLoaderName() {
  if (!loaderNameEl) return;

  const applyNext = () => {
    loaderIndex = (loaderIndex + 1) % loaderNames.length;
    loaderNameEl.textContent = loaderNames[loaderIndex];
  };

  if (prefersReducedMotion) {
    applyNext();
    return;
  }

  loaderNameEl.classList.add("fade");
  setTimeout(() => {
    applyNext();
    loaderNameEl.classList.remove("fade");
  }, 300);
}

if (loaderNameEl) {
  loaderInterval = setInterval(cycleLoaderName, 700);
}

// Initial Loading Sequence
window.addEventListener("load", () => {
  const tl = gsap.timeline();
  const yOffset = prefersReducedMotion ? 0 : 50;

  tl.call(
    () => {
      // Stop the name cycle before it fades out
      if (loaderInterval) clearInterval(loaderInterval);
    },
    [],
    1.4,
  )
    .to(".loader-name-wrapper, .loader-mug", { opacity: 0, duration: 0.4, delay: 1.5 })
    .to(
      ".loader-progress",
      {
        scaleX: 0,
        duration: 0.5,
        transformOrigin: "right",
        ease: "power2.inOut",
      },
      "-=0.2",
    )
    .to(".loader", {
      yPercent: -100,
      duration: 1,
      ease: "power3.inOut",
      onComplete: () => {
        document.body.style.overflow = "auto";
      },
    })

    .set(".gs-reveal", { autoAlpha: 1 })
    .fromTo(
      ".hero-title",
      { y: yOffset, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.2, ease: "power3.out" },
      "-=0.5",
    )
    .fromTo(
      ".hero-bottom-text",
      { y: yOffset * 0.5, opacity: 0 },
      { y: 0, opacity: 1, duration: 1, ease: "power3.out" },
      "-=0.8",
    )
    .fromTo(
      ".scroll-prompt",
      { opacity: 0 },
      { opacity: 0.6, duration: 1 },
      "-=0.2",
    );
});

// Setup Background Scene
const bgContainer = document.getElementById("webgl-container");
const bg = initBackgroundScene(bgContainer);

// Setup Desk Scene (on the right side of the hero section)
const deskContainer = document.getElementById("hero-3d-canvas-container");
const desk = initDeskScene(deskContainer);

// Setup About Scene (AI Robot Core)
const aboutContainer = document.getElementById("about-3d-canvas-container");
const about = initAboutScene(aboutContainer);

// Map global references for timeline animations
const camera = bg.camera;
const coreGroup = bg.mesh;
const particlesMesh = bg.mesh;
const pointLight = desk.pointLight;
const renderer = bg.renderer;

// Render Loop
const clock = new THREE.Clock();
let mouseX = 0,
  mouseY = 0;
let targetX = 0,
  targetY = 0;

if (!prefersReducedMotion) {
  document.addEventListener("mousemove", (e) => {
    mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
  });
}

function animate() {
  requestAnimationFrame(animate);
  const time = clock.getElapsedTime();

  // Background Particles
  if (bg.mesh) {
    bg.mesh.rotation.y = time * 0.02;
    bg.renderer.render(bg.scene, bg.camera);
  }

  // Desk setup
  if (desk.deskGroup) {
    // Spin Fans
    if (desk.blades1 && desk.blades2) {
      desk.blades1.rotation.z = time * 8;
      desk.blades2.rotation.z = time * 8;
    }

    if (desk.controls) desk.controls.update();
    desk.renderer.render(desk.scene, desk.camera);
  }

  // About Data Network Scene
  if (about && about.networkGroup) {
    // Smooth continuous rotation of the entire network globe
    about.networkGroup.rotation.y = time * 0.15;
    about.networkGroup.rotation.x = Math.sin(time * 0.2) * 0.1;

    // Spin particles counter-clockwise
    if (about.particles) {
      about.particles.rotation.y = -time * 0.05;
      about.particles.rotation.x = Math.sin(time * 0.1) * 0.05;
    }

    about.renderer.render(about.scene, about.camera);
  }
}
animate();

// Resizing
window.addEventListener("resize", () => {
  // Update Background Scene
  bg.camera.aspect = window.innerWidth / window.innerHeight;
  bg.camera.updateProjectionMatrix();
  bg.renderer.setSize(window.innerWidth, window.innerHeight);

  // Update Desk Scene
  if (deskContainer && desk.camera) {
    const width = deskContainer.clientWidth;
    const height = deskContainer.clientHeight;
    desk.camera.aspect = width / height;
    desk.camera.updateProjectionMatrix();
    desk.renderer.setSize(width, height);
  }

  // Update About Scene
  if (aboutContainer && about && about.camera) {
    const width = aboutContainer.clientWidth;
    const height = aboutContainer.clientHeight;
    about.camera.aspect = width / height;
    about.camera.updateProjectionMatrix();
    about.renderer.setSize(width, height);
  }
});

document.addEventListener("visibilitychange", () => {
  document.hidden ? clock.stop() : clock.start();
});

// Smooth Scrolling with Lenis
const lenis = new Lenis({
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  direction: "vertical",
  gestureDirection: "vertical",
  smooth: true,
  mouseMultiplier: 1,
  smoothTouch: false,
  touchMultiplier: 2,
});

function raf(time) {
  lenis.raf(time);
  requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

// GSAP Scroll Animations
const yOffset = prefersReducedMotion ? 0 : 50;

document
  .querySelectorAll(".gs-reveal:not(.hero-title):not(.hero-subtitle)")
  .forEach((el) => {
    gsap.fromTo(
      el,
      { y: yOffset, autoAlpha: 0 },
      {
        y: 0,
        autoAlpha: 1,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 85%",
          toggleActions: "play none none reverse",
        },
      },
    );
  });

gsap.to(".work-card", {
  y: 0,
  opacity: 1,
  duration: 1,
  stagger: 0.2,
  ease: "power3.out",
  scrollTrigger: { trigger: "#work", start: "top 75%" },
});

document.querySelectorAll(".counter").forEach((counter) => {
  ScrollTrigger.create({
    trigger: counter,
    start: "top 85%",
    once: true,
    onEnter: () => {
      const target = +counter.getAttribute("data-target");
      const suffix = counter.getAttribute("data-suffix");
      const obj = { val: 0 };
      gsap.to(obj, {
        val: target,
        duration: 2.5,
        ease: "power2.out",
        onUpdate: () => {
          counter.innerText = Math.floor(obj.val) + suffix;
        },
      });
    },
  });
});

// 3D Camera / Core ScrollTrigger Sequence
const tl3D = gsap.timeline({
  scrollTrigger: {
    trigger: "#smooth-wrapper",
    start: "top top",
    end: "bottom bottom",
    scrub: 1,
  },
});

tl3D
  .to(
    camera.position,
    { x: 4, y: 1, z: 14, duration: 1, ease: "none" },
    "reveal",
  )
  .to(coreGroup.position, { x: -4, duration: 1, ease: "none" }, "reveal")
  .to(
    particlesMesh.scale,
    { x: 1.3, y: 1.3, z: 1.3, duration: 1, ease: "none" },
    "reveal",
  );

tl3D
  .to(
    camera.position,
    { x: -4, y: -2, z: 8, duration: 1, ease: "none" },
    "work",
  )
  .to(coreGroup.position, { x: 5, y: 1, duration: 1, ease: "none" }, "work")
  .to(
    particlesMesh.scale,
    { x: 1, y: 1, z: 1, duration: 1, ease: "none" },
    "work",
  );

tl3D
  .to(
    camera.position,
    { x: 0, y: 3, z: 10, duration: 1, ease: "none" },
    "skills",
  )
  .to(coreGroup.position, { x: 0, y: 0, duration: 1, ease: "none" }, "skills")
  .to(
    particlesMesh.scale,
    { x: 1.5, y: 1.5, z: 1.5, duration: 1, ease: "none" },
    "skills",
  );

tl3D
  .to(
    camera.position,
    { x: 0, y: 0, z: 15, duration: 1, ease: "none" },
    "contact_start",
  )
  .to(
    coreGroup.position,
    { x: 0, y: 0, duration: 1, ease: "none" },
    "contact_start",
  )
  .to(
    coreGroup.scale,
    { x: 0.01, y: 0.01, z: 0.01, duration: 0.8, ease: "power2.in" },
    "contact_start+=0.2",
  )
  .to(
    pointLight,
    { intensity: 15, duration: 0.8, ease: "power2.in" },
    "contact_start+=0.2",
  )

  .to(
    coreGroup.scale,
    { x: 6, y: 6, z: 6, duration: 0.2, ease: "power2.out" },
    "contact_end",
  )
  .to(
    pointLight,
    { intensity: 0, duration: 0.2, ease: "power2.out" },
    "contact_end",
  )
  .to(
    particlesMesh.material,
    { opacity: 0, duration: 0.2, ease: "none" },
    "contact_end",
  );

// Custom Cursor
if (!prefersReducedMotion && window.matchMedia("(pointer: fine)").matches) {
  const cursorDot = document.querySelector(".cursor-dot");
  const cursorRing = document.querySelector(".cursor-ring");
  const interactives = document.querySelectorAll("a, button, .glass-panel");

  let cMouseX = window.innerWidth / 2,
    cMouseY = window.innerHeight / 2;
  let ringX = cMouseX,
    ringY = cMouseY;

  document.addEventListener("mousemove", (e) => {
    cMouseX = e.clientX;
    cMouseY = e.clientY;
    cursorDot.style.left = cMouseX + "px";
    cursorDot.style.top = cMouseY + "px";
  });

  gsap.ticker.add(() => {
    ringX += (cMouseX - ringX) * 0.15;
    ringY += (cMouseY - ringY) * 0.15;
    cursorRing.style.left = ringX + "px";
    cursorRing.style.top = ringY + "px";
  });

  interactives.forEach((el) => {
    el.addEventListener("mouseenter", () => {
      gsap.to(cursorRing, {
        width: 50,
        height: 50,
        backgroundColor: "rgba(255, 255, 255, 0.1)",
        borderColor: "rgba(255, 255, 255, 1)",
        duration: 0.3,
      });
      gsap.to(cursorDot, { scale: 0.5, duration: 0.3 });
    });
    el.addEventListener("mouseleave", () => {
      gsap.to(cursorRing, {
        width: 32,
        height: 32,
        backgroundColor: "transparent",
        borderColor: "rgba(255, 255, 255, 0.8)",
        duration: 0.3,
      });
      gsap.to(cursorDot, { scale: 1, duration: 0.3 });
    });
  });
}
