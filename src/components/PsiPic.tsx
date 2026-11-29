/** Psi as an illustration (public/psi/*.webp, 1024 px, transparent): the ten poses generated in
 *  the app-mascot style, upscaled ×4 with Real-ESRGAN and cut out with rembg. It floats gently
 *  and hops on hover (styles in src/components/psi.css, off with reduced motion).
 *  For per-part animation (blink, tail, eyes that follow the pointer) use PsiLive (SVG). */

export type PsiPose = "saluda" | "celebra" | "ipad" | "lee" | "cronometro" | "racha" | "ups" | "insiste" | "duerme" | "premium";

const ALT: Record<PsiPose, string> = {
  saluda: "Psi, el gato de Kwanta, saluda desde su caja",
  celebra: "Psi salta feliz con las patas arriba",
  ipad: "Psi escribe en una tableta y gana su A1",
  lee: "Psi lee un libro con la fórmula F = ma",
  cronometro: "Psi, sorprendido, sostiene un cronómetro",
  racha: "Psi abraza una llama con el número 7",
  ups: "Psi, preocupado, se asoma de su caja junto a una ✗ roja",
  insiste: "Psi, serio, levanta el dedo junto a un signo de exclamación",
  duerme: "Psi duerme dentro de su caja",
  premium: "Psi iridiscente con birrete y medalla del 7",
};

/** Poses that also ship a 640 px copy (psi-<pose>-640.webp) for small screens. */
const SMALL = new Set<PsiPose>(["saluda"]);

export default function PsiPic({ pose, priority = false, decorative = false, className = "", sizes }: {
  pose: PsiPose; priority?: boolean; decorative?: boolean; className?: string;
  /** with `sizes`, poses in SMALL get a srcset (640 / 1024 px) */
  sizes?: string;
}) {
  const responsive = sizes && SMALL.has(pose);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/psi/psi-${pose}.webp`}
      srcSet={responsive ? `/psi/psi-${pose}-640.webp 640w, /psi/psi-${pose}.webp 1024w` : undefined}
      sizes={responsive ? sizes : undefined}
      width={1024}
      height={1024}
      alt={decorative ? "" : ALT[pose]}
      className={`psi-pic ${className}`}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      draggable={false}
    />
  );
}
