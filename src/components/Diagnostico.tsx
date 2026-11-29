"use client";
/**
 * The free diagnostic: 10 multiple-choice questions (every device) and
 * 3 exam sheets (iPad by hand, computer by typing; skipped on the phone).
 * Progress lives in this browser only (no account in the MVP).
 */
import Link from "next/link";
import HomeLink from "./HomeLink";
import { useEffect, useState } from "react";
import { LETTERS, MCQS, SHEETS, SHEET_MAX } from "@/lib/content";
import { share, UNIT_NAME, UNITS, type Unit } from "@/lib/scoring";
import { DIAG_KEY, diagResult, freshDiag, type DiagState } from "@/lib/diag";
import { store } from "@/lib/storage";
import { MODE_LABEL } from "@/lib/device";
import { useDevice } from "./Device";
import SheetStep from "./SheetStep";
import LeadForm from "./LeadForm";
import { IlloDiagnostic } from "./Illos";

type State = DiagState;
const KEY = DIAG_KEY;
const fresh = freshDiag;

const UCOL: Record<Unit, string> = { A: "var(--uA)", B: "var(--uB)", C: "var(--uC)", D: "var(--uD)", E: "var(--uE)" };
const PREVENTA = process.env.NEXT_PUBLIC_PREVENTA_URL;

export default function Diagnostico() {
  const { mode, setMode } = useDevice();
  const [s, setS] = useState<State | null>(null);

  useEffect(() => {
    const saved = store.get<State | null>(KEY, null);
    setS(saved && saved.v === 1 ? saved : fresh());
  }, []);

  useEffect(() => {
    if (s) store.set(KEY, s);
  }, [s]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [s?.stage, s?.mcq, s?.sheet]);

  if (!s || !mode) return <div className="diag wrap"><p className="muted">Cargando…</p></div>;

  const up = (patch: Partial<State>) => setS((prev) => ({ ...(prev as State), ...patch }));
  const restart = () => {
    SHEETS.forEach((sh) => store.del(`kw-ink-${sh.id}`));
    setS(fresh());
  };
  const started = Object.keys(s.answers).length > 0;

  /* ---------- intro ---------- */
  if (s.stage === "intro") {
    return (
      <div className="diag wrap" style={{ maxWidth: 820 }}>
        <div className="pagehead">
          <div className="pagehead-text">
            <p className="eyebrow">Diagnóstico gratis · Física IB</p>
            <h1>¿Cuánta física sabes?</h1>
            <p className="muted" style={{ fontSize: "1.08rem" }}>
              15 minutos. 10 preguntas de opción múltiple, como en la Prueba 1A, y 3 preguntas de desarrollo en hoja de examen, como en la Prueba 2.
              Al final ves tu nota proyectada, qué temas te cuestan y un plan de 12 semanas.
            </p>
          </div>
          <IlloDiagnostic className="pagehead-art" />
        </div>
        <div className="callout">
          <b>Estás en {MODE_LABEL[mode]}</b>
          {mode === "ipad" && <span>Las preguntas de desarrollo se escriben a mano con el Apple Pencil, sobre la hoja de examen.</span>}
          {mode === "computadora" && <span>Las preguntas de desarrollo se escriben renglón por renglón con el teclado, sobre la hoja de examen.</span>}
          {mode === "telefono" && <span>En el teléfono haces la parte de opción múltiple. Las preguntas de desarrollo se hacen en iPad (a mano) o en computadora (tecleando).</span>}
          <span className="mode-pick">¿No es tu dispositivo? Cambiar a:{" "}
            {(["ipad", "computadora", "telefono"] as const).filter((m) => m !== mode).map((m, i) => (
              <span key={m}>{i > 0 && " · "}<button type="button" className="linkbtn" onClick={() => setMode(m)}>{MODE_LABEL[m]}</button></span>
            ))}
          </span>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <span className="muted">Nivel:</span>
          {(["NM", "NS"] as const).map((l) => (
            <button key={l} type="button" className="btn sm" aria-pressed={s.level === l} style={s.level === l ? { borderColor: "var(--brand-shadow)", background: "var(--brand)" } : undefined} onClick={() => up({ level: l })}>
              {l === "NM" ? "Nivel Medio (NM)" : "Nivel Superior (NS)"}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {started ? (
            <>
              <button className="btn primary" type="button" onClick={() => up({ stage: s.mcq >= MCQS.length ? "sheets" : "mcq" })}>Continuar donde me quedé</button>
              <button className="btn" type="button" onClick={restart}>Empezar de nuevo</button>
            </>
          ) : (
            <button className="btn primary" type="button" onClick={() => up({ stage: "mcq" })}>Empezar diagnóstico</button>
          )}
        </div>
      </div>
    );
  }

  /* ---------- multiple choice ---------- */
  if (s.stage === "mcq") {
    const q = MCQS[s.mcq];
    const chosen = s.answers[q.id];
    const checked = !!s.checked[q.id];
    const last = s.mcq === MCQS.length - 1;
    return (
      <div className="diag wrap">
        <div className="mcq">
          <div className="progress" aria-hidden="true">
            {MCQS.map((m, i) => <i key={m.id} className={i < s.mcq ? "done" : i === s.mcq ? "cur" : ""} />)}
          </div>
          <div className="step-head">
            <span className="eyebrow">Opción múltiple · {s.mcq + 1} de {MCQS.length}</span>
            <span className="muted mono" style={{ fontSize: ".8rem" }}>{q.topic}</span>
          </div>
          <p className="q">{q.q}</p>
          <div className="opts" role="radiogroup" aria-label="Opciones">
            {q.options.map((o, i) => {
              let cls = "opt";
              if (checked && i === q.answer) cls += " right";
              else if (checked && i === chosen) cls += " wrong";
              return (
                <button key={i} type="button" role="radio" aria-checked={chosen === i} aria-pressed={chosen === i} className={cls} disabled={checked}
                  onClick={() => up({ answers: { ...s.answers, [q.id]: i } })}>
                  <span className="l">{LETTERS[i]}</span><span>{o}</span>
                </button>
              );
            })}
          </div>
          {checked && (
            <div className={"why" + (chosen === q.answer ? "" : " no")}>
              <b>{chosen === q.answer ? "Correcto." : `La respuesta es ${LETTERS[q.answer]}.`}</b> {q.why}
            </div>
          )}
          <div style={{ display: "flex", gap: 10, justifyContent: "space-between", flexWrap: "wrap" }}>
            <button className="btn ghost" type="button" disabled={s.mcq === 0} onClick={() => up({ mcq: s.mcq - 1 })}>Anterior</button>
            {!checked ? (
              <button className="btn primary" type="button" disabled={chosen === undefined} onClick={() => up({ checked: { ...s.checked, [q.id]: true } })}>Comprobar</button>
            ) : (
              <button className="btn primary" type="button" onClick={() => (last ? up({ stage: "sheets", mcq: MCQS.length }) : up({ mcq: s.mcq + 1 }))}>
                {last ? "Ir a las preguntas de desarrollo" : "Siguiente"}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ---------- sheets intro ---------- */
  if (s.stage === "sheets") {
    return (
      <div className="diag wrap" style={{ maxWidth: 820 }}>
        <p className="eyebrow">Parte 2 · Preguntas de desarrollo</p>
        <h2>3 preguntas en hoja de examen</h2>
        {mode === "telefono" ? (
          <>
            <div className="callout">
              <b>Esta parte se hace en iPad o computadora</b>
              <span>En el teléfono, Kwanta es para repasar rápido, ver tus correcciones y tu progreso. Las preguntas de desarrollo necesitan la hoja completa: a mano en iPad o tecleando en computadora.</span>
              <span className="muted" style={{ fontSize: ".88rem" }}>Tus respuestas de opción múltiple se guardan en este teléfono. Sin cuenta todavía, no pasan solas a otro dispositivo.</span>
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button className="btn primary" type="button" onClick={() => up({ stage: "results" })}>Ver mi resultado con opción múltiple</button>
            </div>
          </>
        ) : (
          <>
            <p className="muted" style={{ fontSize: "1.05rem" }}>
              {mode === "ipad"
                ? "Escribe con el Apple Pencil dentro de cada recuadro, como en el examen. Al terminar ves el esquema de marcas punto por punto."
                : "Escribe un paso por renglón dentro de cada recuadro. Al terminar, Kwanta revisa cada renglón y deja las marcas en el margen, como un examinador."}
            </p>
            <div className="grid3">
              {SHEETS.map((sh) => (
                <div key={sh.id} className="card">
                  <span className="pill">{sh.topic}</span>
                  <span className="muted">{sh.paper} · {SHEET_MAX(sh)} marcas</span>
                  {s.done[sh.id] && <span className="pill ok">Hecha</span>}
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button className="btn primary" type="button" onClick={() => up({ stage: "sheet", sheet: Math.min(s.sheet, SHEETS.length - 1) })}>
                {Object.keys(s.done).length ? "Continuar" : "Empezar hoja 1"}
              </button>
              <button className="btn ghost" type="button" onClick={() => up({ stage: "results" })}>Saltar y ver resultado</button>
            </div>
          </>
        )}
      </div>
    );
  }

  /* ---------- one sheet ---------- */
  if (s.stage === "sheet" && mode !== "telefono") {
    const sh = SHEETS[s.sheet];
    const last = s.sheet === SHEETS.length - 1;
    return (
      <div className="diag wrap">
        <div className="step-head">
          <span className="eyebrow">Hoja {s.sheet + 1} de {SHEETS.length} · {sh.topic}</span>
          <span className="sh-exits">
            <button className="btn ghost sm" type="button" onClick={() => up({ stage: "sheets" })}>Volver</button>
            <HomeLink />
          </span>
        </div>
        <SheetStep
          key={sh.id + mode}
          sheet={sh}
          mode={mode}
          typed={s.typed[sh.id] ?? sh.parts.map((p) => Array(p.rows).fill(""))}
          onTyped={(t) => setS((prev) => ({ ...(prev as State), typed: { ...(prev as State).typed, [sh.id]: t } }))}
          awarded={s.awarded[sh.id]}
          onAwarded={(a) => setS((prev) => ({ ...(prev as State), awarded: { ...(prev as State).awarded, [sh.id]: a } }))}
          marked={!!s.marked[sh.id]}
          onMarked={(m) => setS((prev) => ({ ...(prev as State), marked: { ...(prev as State).marked, [sh.id]: m } }))}
          nextLabel={last ? "Ver mi resultado" : "Siguiente hoja"}
          onNext={() => setS((prev) => {
            const p = prev as State;
            const done = p.marked[sh.id] ? { ...p.done, [sh.id]: true } : p.done;
            return last ? { ...p, done, stage: "results" } : { ...p, done, sheet: p.sheet + 1 };
          })}
        />
      </div>
    );
  }

  /* ---------- results: a dashboard ----------
     Calm on purpose: one summary card on top, data in tables and a timeline, color only where it
     carries data (unit badges and bars) and one accent card for the next step. */
  const wrong = MCQS.filter((q) => s.answers[q.id] !== undefined && s.answers[q.id] !== q.answer);
  const { tally, sheetsDone, earned, possible, grade, weeks } = diagResult(s);
  const pctAll = Math.round((earned / Math.max(1, possible)) * 100);
  const mcqRight = MCQS.filter((q) => s.answers[q.id] === q.answer).length;
  const first = weeks[0].unit;
  const blocks: { key: string; label: string; color: string; badge: string; w: [number, number] }[] = [
    ...weeks.map((b) => ({ key: b.unit, label: SHORT[b.unit], color: UCOL[b.unit], badge: b.unit, w: b.weeks })),
    { key: "M", label: "Simulacros", color: "var(--ink)", badge: "P", w: [11, 12] as [number, number] },
  ];

  return (
    <div className="diag wrap rdash">
      <header className="rd-head">
        <div className="rd-title">
          <p className="eyebrow">Diagnóstico · Física IB {s.level}</p>
          <h1>Tu punto de partida</h1>
          <p className="rd-meta">{MCQS.length} preguntas de opción múltiple · {sheetsDone} de {SHEETS.length} hojas de examen · {possible} marcas en total</p>
        </div>
        <div className="rd-actions">
          <button className="btn sm" type="button" onClick={restart}>Repetir diagnóstico</button>
          <Link className="btn ghost sm" href="/">Inicio</Link>
        </div>
      </header>

      <div className="bento">
        {/* summary: the grade, where it sits on the 1-7 scale, and the three numbers behind it */}
        <section className="tile rd-over" aria-label="Resumen">
          <div className="ro-grade">
            <span className="ro-lab">Nota proyectada</span>
            <span className="ro-num"><b>{grade}</b><span>/ 7</span></span>
            <span className={"ro-delta" + (grade >= 7 ? " ok" : "")}>{grade >= 7 ? "En la meta" : `A ${7 - grade} ${7 - grade === 1 ? "nivel" : "niveles"} del 7`}</span>
          </div>
          <div className="ro-scale">
            <ol className="ro-steps" aria-label={`Escala del 1 al 7: hoy ${grade}, meta 7`}>
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <li key={n} className={(n < grade ? "on" : "") + (n === grade ? " now" : "") + (n === 7 ? " goal" : "")}>
                  <span>{n}</span>
                  {n === grade && <em>Hoy</em>}
                  {n === 7 && n !== grade && <em>Meta</em>}
                </li>
              ))}
            </ol>
            <p className="ro-say">
              {sheetsDone === 0 && <span className="pill sun">Solo opción múltiple: menos preciso</span>}{" "}
              {grade >= 7 ? "Ya estás en el 7: el reto es sostenerlo en todas las unidades y con tiempo de examen." : <>Tu plan empieza por <b>{UNIT_NAME[first].toLowerCase()}</b>, la unidad donde hoy pierdes más marcas.</>}
            </p>
          </div>
          <dl className="ro-stats">
            <div><dt>Marcas</dt><dd>{earned}<small>/{possible}</small></dd><span className="ro-bar" aria-hidden="true"><i style={{ width: `${pctAll}%` }} /></span><span className="ro-foot">{pctAll}% del total</span></div>
            <div><dt>Opción múltiple</dt><dd>{mcqRight}<small>/{MCQS.length}</small></dd><span className="ro-foot">correctas</span></div>
            <div><dt>Hojas de examen</dt><dd>{sheetsDone}<small>/{SHEETS.length}</small></dd><span className="ro-foot">{sheetsDone === SHEETS.length ? "completas" : "hechas"}</span></div>
          </dl>
        </section>

        <section className="tile span-7" aria-labelledby="rd-units">
          <header className="rd-sh"><h2 id="rd-units">Rendimiento por unidad</h2><span className="rd-key"><i aria-hidden="true" /> 70 % ≈ nivel 7</span></header>
          <ul className="ru">
            {UNITS.map((u) => {
              const t = tally[u];
              const pct = Math.round(share(t) * 100);
              return (
                <li key={u}>
                  <span className="ubadge sm" style={{ background: UCOL[u] }}>{u}</span>
                  <span className="ru-name">{UNIT_NAME[u]}</span>
                  <span className="ru-track" aria-hidden="true"><i style={{ width: `${t.possible ? Math.max(pct, 2) : 0}%`, background: UCOL[u] }} /><b /></span>
                  <span className="ru-pct">{t.possible ? `${pct}%` : "—"}</span>
                  <span className="ru-marks">{t.possible ? `${t.earned}/${t.possible}` : "sin datos"}</span>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="tile span-5" aria-labelledby="rd-plan">
          <header className="rd-sh"><h2 id="rd-plan">Plan de 12 semanas</h2><span className="rd-key">por semana</span></header>
          <div className="gantt" role="table" aria-label="Plan de 12 semanas por unidad">
            <div className="g-row g-head" role="row">
              <span role="columnheader" className="g-lab">Unidad</span>
              {Array.from({ length: 12 }, (_, i) => <span key={i} role="columnheader" className="g-wk">{i + 1}</span>)}
            </div>
            {blocks.map((b) => (
              <div key={b.key} className="g-row" role="row">
                <span role="rowheader" className="g-lab"><span className="ubadge sm" style={{ background: b.color }}>{b.badge}</span>{b.label}</span>
                {Array.from({ length: 12 }, (_, i) => <i key={i} className="g-cell" style={{ gridColumn: i + 2 }} aria-hidden="true" />)}
                <span role="cell" className="g-bar" style={{ gridColumn: `${b.w[0] + 1} / ${b.w[1] + 2}`, background: b.color }}>
                  <span className="sr">Semanas {b.w[0]} a {b.w[1]}</span>
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="tile span-7" aria-labelledby="rd-miss">
          <header className="rd-sh"><h2 id="rd-miss">Preguntas a repasar</h2><span className="rd-count">{wrong.length}</span></header>
          {wrong.length ? (
            <div className="rq">
              {wrong.map((q, i) => (
                <details key={q.id} open={i === 0}>
                  <summary>
                    <span className="ubadge sm" style={{ background: UCOL[q.unit] }}>{q.unit}</span>
                    <span className="rq-topic">{q.topic}</span>
                    <span className="rq-tag">Incorrecta</span>
                  </summary>
                  <p>{q.why}</p>
                </details>
              ))}
            </div>
          ) : <p className="muted">Acertaste todas las de opción múltiple. Las hojas de examen dicen dónde se te van las marcas.</p>}
        </section>

        <div className="span-5 rd-side">
          <section className="tile hero-step rd-sprint" aria-label="Siguiente paso">
            <span className="hs-eyebrow">Siguiente paso</span>
            <h2>Sprint al 7</h2>
            <ul className="rs-list">
              <li>Hojas personalizadas sin límite, en el orden de tu plan</li>
              <li>Simulacros de Prueba 2 con tiempo real</li>
              <li>Corrección automática con el esquema de marcas</li>
            </ul>
            <p className="rs-price"><b>$19 USD</b> al mes, o <b>$59</b> hasta tu examen con precio de fundador</p>
            {PREVENTA ? (
              <a className="btn onbrand" href={PREVENTA} target="_blank" rel="noopener">Empieza tu Sprint · Mercado Pago</a>
            ) : (
              <Link className="btn onbrand" href="/precios#sprint">Ver el Sprint al 7</Link>
            )}
            <span className="rs-fine">14 días para probarlo o te devolvemos el dinero.</span>
          </section>
          <LeadForm result={{
            nivel: s.level,
            dispositivo: MODE_LABEL[mode],
            nota: String(grade),
            marcas: `${earned}/${possible}`,
            porcentaje: `${pctAll}%`,
            A: tally.A.possible ? `${Math.round(share(tally.A) * 100)}%` : "",
            B: tally.B.possible ? `${Math.round(share(tally.B) * 100)}%` : "",
            C: tally.C.possible ? `${Math.round(share(tally.C) * 100)}%` : "",
            D: tally.D.possible ? `${Math.round(share(tally.D) * 100)}%` : "",
            E: tally.E.possible ? `${Math.round(share(tally.E) * 100)}%` : "",
            hojas: `${sheetsDone}/${SHEETS.length}`,
          }} />
        </div>
      </div>

      <p className="muted rd-small">La nota usa fronteras aproximadas: las reales cambian en cada convocatoria. Con {possible} marcas es una estimación, no una predicción.</p>
    </div>
  );
}

/** Short unit names for tight spaces (the plan's timeline). */
const SHORT: Record<Unit, string> = { A: "Movimiento", B: "Materia", C: "Ondas", D: "Campos", E: "Nuclear" };
