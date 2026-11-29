import Link from "next/link";
import HeroSheet from "./HeroSheet";
import PsiPic from "./PsiPic";
import SkyHeroFx from "./SkyHeroFx";

/** The landing hero: a deep sky and a giant headline (extruded letters, a single yellow accent on
 *  the 7) across the full width; under it the sentence and the button on the left, and the product
 *  on the right: an exam sheet that writes itself and gets its M1/A1 marks, Psi waving in front.
 *  Quiet by design: one headline, one sentence, one button, the product; lots of sky around them,
 *  given depth by a faint graph-paper grid and far, blurred clouds. "Física IB" leads in green
 *  (the brand's "correct"; red is kept for the examiner's marks).
 *  The art's planes move with the pointer (SkyHeroFx). Every animation runs once and ends in
 *  under 5 s (WCAG 2.2.2); none with prefers-reduced-motion.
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
      {/* texture: far clouds, small and blurred, kept away from the white headline */}
      <Cloud className="far f1" />
      <Cloud className="far f2" />
      <Cloud className="far f3" />
      <Cloud className="far f4" />
      <div className="wrap sky-in">
        {/* one idea, very big: the headline runs the full width on desktop */}
        <div className="sky-head">
          <p className="sky-kicker"><span className="sky-subject">Física IB</span><span>Temario 2025 · NM y NS · en español</span></p>
          <h1 id="sky-title" className="sky-mega">
            <span className="sr">Sube hasta el 7 en Física IB, hoja por hoja.</span>
            <span className="sky-main" aria-hidden="true"><Letters /></span>
          </h1>
        </div>

        <div className="sky-copy">
          <p className="sky-lede">Hojas de examen estilo Prueba 2 que escribes a mano o tecleas, corregidas paso a paso con el esquema de marcas.</p>
          <div className="sky-ctas">
            <Link className="btn sky-btn" href="/diagnostico">Haz el diagnóstico gratis</Link>
            <p className="sky-note">15 minutos · tu nota del 1 al 7 · sin crear cuenta</p>
            <p className="sky-login">¿Ya tienes cuenta? <Link href="/entrar">Entra</Link></p>
          </div>
        </div>

        {/* the product: the sheet marks itself; Psi waves from his box in front of it */}
        <div className="sky-art">
          <Cloud className="mid" />
          <div className="sky-sheet"><HeroSheet live /></div>
          <div className="sky-psi"><PsiPic pose="saluda" priority decorative sizes="(max-width: 860px) 220px, 340px" /></div>
          <Cloud className="near" />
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
