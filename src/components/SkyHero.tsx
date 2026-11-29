import Link from "next/link";
import HeroSheet from "./HeroSheet";
import PsiPic from "./PsiPic";
import SkyHeroFx from "./SkyHeroFx";

/** The landing hero: a deep sky, a giant headline in layers (outlined echo, extruded letters,
 *  cast shadow) with a single yellow accent on the 7, and the product itself on the right: an
 *  exam sheet that writes itself and gets its M1/A1 marks, with Psi waving from his box in front.
 *  Clouds on three planes; the planes move with the pointer (SkyHeroFx). Every animation runs
 *  once and ends in under 5 s (WCAG 2.2.2); none with prefers-reduced-motion.
 *  Trust is only what is true today: the 2025 syllabus, the Paper 2 format, free, no account.
 *  Styles: src/app/landing.css (sky-*). Cloud: Microsoft Fluent Emoji 3D (MIT). */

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
  return (
    <section id="sky" className="sky" aria-labelledby="sky-title">
      <SkyHeroFx />
      {/* far clouds: small, blurred, behind everything */}
      <Cloud className="far f1" />
      <Cloud className="far f2" />
      <Cloud className="far f3" />

      <div className="wrap sky-in">
        <div className="sky-copy">
          <p className="sky-kicker">Física IB · temario 2025 · NM y NS · en español</p>
          <h1 id="sky-title" className="sky-mega">
            <span className="sr">Sube hasta el 7 en Física IB, hoja por hoja.</span>
            <span className="sky-echo" aria-hidden="true">SUBE<br />AL <span className="seven">7.</span></span>
            <span className="sky-main" aria-hidden="true"><Letters /></span>
          </h1>
          <p className="sky-lede"><i aria-hidden="true" />Hojas de examen estilo Prueba 2 que escribes a mano o tecleas, corregidas paso a paso con el esquema de marcas.</p>
          <div className="sky-ctas">
            <Link className="btn sky-btn lg" href="/diagnostico">Haz el diagnóstico gratis</Link>
            <p className="sky-note">15 minutos · tu nota del 1 al 7 · sin crear cuenta</p>
            <p className="sky-login">¿Ya tienes cuenta? <Link href="/entrar">Entra</Link></p>
          </div>
          {/* proof without users yet: the size of the product, counted from src/lib/bank (TOPICS) */}
          <ul className="sky-facts" aria-label="Kwanta en números">
            <li><b>149</b><span>tipos de ejercicio, con números nuevos cada vez</span></li>
            <li><b>24</b><span>subtemas de las 5 unidades</span></li>
            <li><b>12</b><span>semanas de plan, por lo que más te cuesta</span></li>
          </ul>
        </div>

        {/* the product: the sheet marks itself; Psi waves from his box in front of it */}
        <div className="sky-art">
          <Cloud className="mid m1" />
          <Cloud className="mid m2" />
          <div className="sky-sheet"><HeroSheet live /></div>
          <div className="sky-psi"><PsiPic pose="saluda" priority decorative sizes="(max-width: 860px) 200px, 300px" /></div>
          <Cloud className="near n1" />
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
