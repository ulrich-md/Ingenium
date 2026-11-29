"use client";
import { useEffect } from "react";

/** The hero's only client code, so the hero itself stays a server component:
 *  1. parallax: the sky's planes follow the pointer (mouse only, off with reduced motion);
 *  2. one call to action at a time: while the hero's button is on screen, the top bar's
 *     "Diagnóstico gratis" steps aside on phones; it comes back once the hero's has scrolled away
 *     (html.hero-past, styles in landing.css). */
export default function SkyHeroFx() {
  useEffect(() => {
    const el = document.getElementById("sky");
    if (!el) return;
    const root = document.documentElement;
    const offs: (() => void)[] = [];

    const cta = el.querySelector(".sky-btn");
    if (cta && "IntersectionObserver" in window) {
      const io = new IntersectionObserver(([e]) => root.classList.toggle("hero-past", !e.isIntersecting));
      io.observe(cta);
      offs.push(() => { io.disconnect(); root.classList.remove("hero-past"); });
    }

    if (!matchMedia("(prefers-reduced-motion: reduce)").matches && matchMedia("(hover: hover)").matches) {
      let frame = 0, mx = 0, my = 0;
      const apply = () => { frame = 0; el.style.setProperty("--mx", mx.toFixed(3)); el.style.setProperty("--my", my.toFixed(3)); };
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        mx = ((e.clientX - r.left) / r.width) * 2 - 1; my = ((e.clientY - r.top) / r.height) * 2 - 1;
        if (!frame) frame = requestAnimationFrame(apply);
      };
      const leave = () => { mx = 0; my = 0; if (!frame) frame = requestAnimationFrame(apply); };
      el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave);
      offs.push(() => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); cancelAnimationFrame(frame); });
    }

    return () => offs.forEach((off) => off());
  }, []);
  return null;
}
