"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import PsiPic from "./PsiPic";

/** The landing hero, after the Aero tennis club landing: a deep sky, a giant headline in three
 *  layers (outlined echo, extruded letters, cast shadow) with Psi breaking through it, clouds on
 *  three planes (far and blurred, behind Psi, one in front of the box) and a single yellow accent.
 *  The layers move at different speeds with the pointer (parallax); the letters drop in once and
 *  the 7 keeps a slow pulse. No motion with prefers-reduced-motion. Styles: src/app/landing.css (sky-*).
 *  Cloud: Microsoft Fluent Emoji 3D (MIT), upscaled ×4 with Real-ESRGAN. */

const LINES = ["SUBE", "AL 7."];

function Letters() {
  let i = 0;
  return (
    <>
      {LINES.map((line, li) => (
        <span key={line} className="sky-line">
          {[...line].map((ch, ci) =>
            ch === " " ? <span key={ci} className="sky-sp" /> :
            <span key={ci} className={`sky-ch${"7.".includes(ch) && li === 1 ? " seven" : ""}`} style={{ "--i": i++ } as React.CSSProperties}>{ch}</span>,
          )}
        </span>
      ))}
    </>
  );
}

const Cloud = ({ className }: { className: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src="/3d/cloud.webp" width={894} height={579} alt="" aria-hidden="true" className={`sky-cloud ${className}`} decoding="async" />
);

export default function SkyHero() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(hover: hover)").matches) return;
    let frame = 0, mx = 0, my = 0;
    const apply = () => { frame = 0; el.style.setProperty("--mx", mx.toFixed(3)); el.style.setProperty("--my", my.toFixed(3)); };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      mx = ((e.clientX - r.left) / r.width) * 2 - 1; my = ((e.clientY - r.top) / r.height) * 2 - 1;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const leave = () => { mx = 0; my = 0; if (!frame) frame = requestAnimationFrame(apply); };
    el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); cancelAnimationFrame(frame); };
  }, []);

  return (
    <section ref={ref} className="sky" aria-labelledby="sky-title">
      {/* far clouds: small, blurred, behind everything */}
      <Cloud className="far f1" />
      <Cloud className="far f2" />
      <Cloud className="far f3" />

      <div className="wrap sky-in">
        <p className="sky-kicker">Física IB · NM y NS · en español</p>
        <div className="sky-stage">
          <h1 id="sky-title" className="sky-mega">
            <span className="sr">Sube hasta el 7 en Física IB, hoja por hoja.</span>
            <span className="sky-echo" aria-hidden="true">SUBE<br />AL <span className="seven">7.</span></span>
            <span className="sky-main" aria-hidden="true"><Letters /></span>
          </h1>
          <div className="sky-psi">
            <Cloud className="mid m1" />
            <Cloud className="mid m2" />
            <PsiPic pose="saluda" priority />
            <Cloud className="near n1" />
            <span className="stk stk-m1" aria-hidden="true">M1 ✓</span>
            <span className="stk stk-n7" aria-hidden="true">n = 7</span>
          </div>
        </div>
        <div className="sky-bottom">
          <p className="sky-lede"><i aria-hidden="true" />Hojas de examen de Física IB que escribes a mano o tecleas, corregidas con el esquema de marcas.</p>
          <div className="sky-ctas">
            <Link className="btn sky-btn lg" href="/diagnostico">Haz el diagnóstico gratis</Link>
            <Link className="btn sky-ghost lg" href="/entrar">Ya tengo cuenta</Link>
          </div>
          <p className="sky-note">15 minutos · sin crear cuenta</p>
        </div>
      </div>

      {/* the cloud bank that ends the hero and melts into the units strip */}
      <svg className="sky-bank" viewBox="0 0 1440 150" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 150 L0 96 C 60 60, 140 62, 190 88 C 230 40, 330 36, 370 84 C 420 56, 500 60, 530 92 C 590 50, 700 48, 740 90 C 800 62, 880 66, 910 94 C 960 46, 1080 44, 1120 90 C 1170 60, 1250 62, 1290 92 C 1330 58, 1410 60, 1440 84 L1440 150 Z" fill="#ffffff" opacity="0.5" />
        <path d="M0 150 L0 118 C 80 92, 160 96, 210 116 C 260 86, 360 84, 400 114 C 460 92, 540 94, 580 118 C 640 88, 740 86, 790 116 C 850 94, 930 96, 970 120 C 1030 90, 1130 88, 1170 116 C 1230 96, 1310 98, 1350 120 C 1390 104, 1420 104, 1440 110 L1440 150 Z" fill="#ffffff" />
      </svg>
    </section>
  );
}
