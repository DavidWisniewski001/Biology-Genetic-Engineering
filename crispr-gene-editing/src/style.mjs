export const CSS = `
:root { --gap: clamp(18px, 3.2vw, 34px); --measure: 64ch; }
/* These resolve against the kit's theme variables, which it sets on <body>,
   so they have to be declared there too and not on :root. */
body.lesson {
  --lrule: color-mix(in srgb, var(--anatomy-text) 62%, transparent);
  --lrule-soft: color-mix(in srgb, var(--anatomy-text) 30%, transparent);
  --lpanel: var(--anatomy-card);
  --laccent: var(--anatomy-strong); margin: 0; padding: 0; font: 16px/1.62 ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  background: var(--anatomy-page); color: var(--anatomy-text); }
.wrap { max-width: 1040px; margin: 0 auto; padding: var(--gap); }
.masthead { padding: clamp(28px, 7vw, 76px) 0 clamp(18px, 3vw, 30px); border-bottom: 1px solid var(--lrule-soft); }
.kicker { font-size: 13px; opacity: .6; margin: 0 0 10px; }
h1 { color: var(--anatomy-strong); font-size: clamp(28px, 5.2vw, 48px); line-height: 1.08; margin: 0 0 14px; font-weight: 620; letter-spacing: -.016em; }
.standfirst { font-size: clamp(16px, 2.1vw, 19px); max-width: var(--measure); opacity: .88; margin: 0 0 18px; }
.meta { font-size: 13.5px; opacity: .68; max-width: var(--measure); margin: 0 0 6px; }
.meta a { color: inherit; }
.safety { font-size: 13px; opacity: .72; max-width: var(--measure); border-left: 2px solid var(--lrule-soft);
  padding-left: 12px; margin: 16px 0 0; }
nav.toc { margin: 26px 0 0; }
nav.toc ol { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); }
nav.toc a { color: inherit; text-decoration: none; display: block; padding: 10px 12px;
  border: 1px solid var(--lrule-soft); border-radius: 8px; font-size: 14px; }
nav.toc a:hover, nav.toc a:focus-visible { border-color: var(--laccent); }
nav.toc b { display: block; color: var(--anatomy-strong); font-weight: 600; }
nav.toc span { opacity: .6; font-size: 12.5px; }

.chapter { padding: clamp(34px, 6vw, 72px) 0; border-bottom: 1px solid var(--lrule-soft); }
.chapter-ref { font-size: 12.5px; opacity: .55; margin: 0 0 8px; }
.chapter h2 { color: var(--anatomy-strong); font-size: clamp(22px, 3.4vw, 32px); line-height: 1.16; margin: 0 0 18px; font-weight: 600; letter-spacing: -.012em; }
.chapter h3 { color: var(--anatomy-strong); font-size: 15px; opacity: .72; margin: 34px 0 14px; font-weight: 600;
  padding-bottom: 7px; border-bottom: 1px solid var(--lrule-soft); max-width: var(--measure); }
.chapter h4 { font-size: 13px; margin: 0 0 8px; font-weight: 600; opacity: .8; }
.prose { max-width: var(--measure); }
.prose p { margin: 0 0 14px; }
code { color: var(--anatomy-strong); font: 13px/1.5 ui-monospace, SFMono-Regular, Menlo, monospace; background: var(--lpanel);
  padding: 1px 5px; border-radius: 4px; }
q { font-style: italic; }

.predict { max-width: var(--measure); border: 1px solid var(--lrule-soft); border-radius: 10px;
  padding: 16px 18px; margin: 22px 0 0; }
.predict h4 { font-size: 13px; opacity: .6; }
.predict p { margin: 0 0 12px; }
.reveal, .reset { font: inherit; font-size: 13px; padding: 7px 14px; border-radius: 7px; cursor: pointer;
  background: var(--lpanel); color: var(--anatomy-strong); border: 1px solid var(--lrule); }
.reveal:hover, .reset:hover { border-color: var(--laccent); }
.predict-a { margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--lrule-soft); }
.predict-a p { margin: 0; opacity: .9; }

.figwrap { margin: 0 0 18px; }
.figwrap .iso-plate { max-width: 100%; }
/* The card's corner labels are nowrap by default, which pushes a long
   readout past the viewport on a phone. Let them wrap and share the width. */
.figwrap .iso-plate-corner { white-space: normal; max-width: 46%; }
.figwrap .iso-plate-corner[data-corner="readout"],
.figwrap .iso-plate-corner[data-corner="title"] { text-align: right; }
@media (max-width: 620px) {
  .figwrap .iso-plate-corners { inset: 12px 13px; }
  .figwrap .iso-plate-corner { font-size: 9.5px; max-width: 52%; }
}

.panel { display: grid; gap: 22px; grid-template-columns: minmax(260px, 340px) 1fr; align-items: start; }
@media (max-width: 760px) { .panel { grid-template-columns: 1fr; } }
.controls { display: grid; gap: 14px; align-content: start; }
.ctl { display: grid; gap: 5px; font-size: 13px; }
.ctl-head { display: flex; gap: 8px; align-items: baseline; }
.ctl-sym { color: var(--anatomy-strong); font: 12px ui-monospace, Menlo, monospace; border: 1px solid var(--lrule-soft);
  border-radius: 4px; padding: 1px 5px; white-space: nowrap; }
.ctl-label { opacity: .7; font-size: 12.5px; }
.ctl input[type=range] { width: 100%; accent-color: var(--laccent); height: 22px; }
.ctl select { font: inherit; font-size: 13px; padding: 7px 9px; border-radius: 7px; width: 100%;
  background: var(--lpanel); color: inherit; border: 1px solid var(--lrule); }
.ctl-val { color: var(--anatomy-strong); font: 13px ui-monospace, Menlo, monospace; }
.ctl-unit { display: none; }
.reset { justify-self: start; margin-top: 4px; }

.readouts { display: grid; gap: 16px; align-content: start; }
.rd { margin: 0; display: grid; gap: 1px; background: var(--lrule-soft); border: 1px solid var(--lrule-soft);
  border-radius: 9px; overflow: hidden; }
.rd-row { display: grid; grid-template-columns: 1fr auto; gap: 12px; padding: 9px 13px;
  background: var(--anatomy-page); align-items: baseline; }
.rd dt { font-size: 12.5px; opacity: .68; }
.rd-hint { display: block; font-size: 11px; opacity: .5; }
.rd dd { margin: 0; color: var(--anatomy-strong); font: 13.5px ui-monospace, Menlo, monospace; text-align: right; }
.moved { font-size: 12.5px; opacity: .72; margin: 0; border-left: 2px solid var(--laccent); padding-left: 11px; }
.sub { font-size: 13px; }
.sub p { margin: 0 0 8px; }
.note { font-size: 12px; opacity: .6; }
.ok { opacity: .85; }

.rules { list-style: none; margin: 0; padding: 0; display: grid; gap: 1px;
  background: var(--lrule-soft); border: 1px solid var(--lrule-soft); border-radius: 9px; overflow: hidden; }
.rule { display: grid; grid-template-columns: auto 1fr; gap: 3px 10px; padding: 9px 13px; background: var(--anatomy-page); }
.rule-k { color: var(--anatomy-strong); font-size: 12.5px; font-weight: 600; }
.rule-v { font: 12px ui-monospace, Menlo, monospace; text-align: right; opacity: .8; }
.rule-n { grid-column: 1 / -1; font-size: 11.5px; opacity: .58; }
.rule[data-met=true] .rule-k::before { content: "met · "; opacity: .55; font-weight: 400; }
.rule[data-met=false] .rule-k::before { content: "not met · "; opacity: .55; font-weight: 400; }

.indels { list-style: none; margin: 0; padding: 0; display: grid; gap: 1px;
  background: var(--lrule-soft); border: 1px solid var(--lrule-soft); border-radius: 9px; overflow: hidden; }
.indel { display: grid; grid-template-columns: 3.5em 4.5em 1fr auto; gap: 10px; padding: 8px 13px;
  background: var(--anatomy-page); font: 12.5px ui-monospace, Menlo, monospace; align-items: baseline; }
.indel-f { font-family: inherit; font-size: 11.5px; opacity: .6; }
.indel[data-shift=true] .indel-s { font-weight: 700; }

table.sym { border-collapse: collapse; width: 100%; max-width: 760px; font-size: 13px; margin: 0 0 8px; }
table.sym th { text-align: left; font-size: 12.5px; opacity: .55; font-weight: 600;
  padding: 0 12px 7px 0; border-bottom: 1px solid var(--lrule-soft); }
table.sym td { padding: 9px 12px 9px 0; border-bottom: 1px solid var(--lrule-soft); vertical-align: top; }
table.sym td:first-child { white-space: nowrap; }

.work { max-width: var(--measure); }
.steps { margin: 0; padding-left: 1.2em; display: grid; gap: 10px; font-size: 14.5px; }
.live { display: block; font: 12.5px ui-monospace, Menlo, monospace; opacity: .75; }

.quiz { max-width: var(--measure); }
.quiz-q { margin: 0 0 12px; }
.quiz-opts { display: grid; gap: 8px; }
.quiz-opts button { font: inherit; color: inherit; font-size: 14px; text-align: left; padding: 11px 14px; cursor: pointer;
  border-radius: 8px; background: var(--lpanel); border: 1px solid var(--lrule); }
.quiz-opts button:hover { border-color: var(--laccent); color: var(--anatomy-strong); }
.quiz-opts button[data-picked=true] { border-color: var(--laccent); background: var(--lpanel); }
.quiz-fb { margin: 12px 0 0; font-size: 13.5px; padding: 12px 14px; border-radius: 8px;
  border: 1px solid var(--lrule-soft); background: var(--lpanel); }

.recap { max-width: var(--measure); margin-top: 32px; padding-top: 18px; border-top: 1px solid var(--lrule-soft); }
.recap p { margin: 0 0 10px; font-size: 14.5px; }
.recap .next { opacity: .72; }

footer.colophon { padding: clamp(30px, 6vw, 64px) 0; font-size: 13px; opacity: .72; max-width: var(--measure); }
footer.colophon h2 { color: var(--anatomy-strong); font-size: 15px; opacity: .78; font-weight: 600; margin: 0 0 12px; }
footer.colophon ul { margin: 0 0 16px; padding-left: 1.1em; display: grid; gap: 7px; }

:where(a, button, select, input, [tabindex]):focus-visible { outline: 2px solid var(--laccent); outline-offset: 2px; border-radius: 6px; }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }

/* ---- part navigation ---- */
.partnav { display: flex; flex-wrap: wrap; gap: 6px; padding: 16px 0 0; }
.partnav a { display: block; padding: 8px 12px; border: 1px solid var(--lrule-soft); border-radius: 8px;
  color: inherit; text-decoration: none; font-size: 12.5px; line-height: 1.3; }
.partnav a:hover { border-color: var(--laccent); }
.partnav a[aria-current=page] { border-color: var(--laccent); background: var(--lpanel); }
.partnav b { display: block; color: var(--anatomy-strong); font-weight: 600; }
.partnav span { opacity: .6; font-size: 11.5px; }
.pn-home { align-self: center; }
.themeb { margin-left: auto; align-self: center; font: inherit; font-size: 12.5px; padding: 8px 14px;
  border-radius: 8px; cursor: pointer; background: var(--lpanel); color: var(--anatomy-strong);
  border: 1px solid var(--lrule); }
.themeb:hover { border-color: var(--laccent); }

.parthead { padding: clamp(24px, 5vw, 56px) 0 clamp(16px, 3vw, 26px); border-bottom: 1px solid var(--lrule-soft); }
.chnum { color: var(--anatomy-strong); font-weight: 600; margin-right: 6px; }

/* ---- the guide carried between chapters ---- */
.passport { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin: 18px 0 0;
  font: 12px ui-monospace, Menlo, monospace; }
.pp-k { color: var(--anatomy-strong); font-weight: 600; letter-spacing: .02em; }
.pp-v { border: 1px solid var(--lrule-soft); border-radius: 999px; padding: 3px 10px; }
.pp-empty { opacity: .6; font-family: inherit; font-size: 12.5px; }
.carry { max-width: var(--measure); font-size: 13.5px; border-left: 2px solid var(--laccent);
  padding-left: 12px; margin: 18px 0 0; opacity: .9; }

/* ---- progress ---- */
.prog { display: flex; align-items: center; gap: 10px; margin: 14px 0 0; font-size: 12.5px; }
.prog-l { opacity: .62; min-width: 5.6em; }
.prog-bar { flex: 1 1 120px; max-width: 240px; height: 5px; border-radius: 999px;
  background: var(--lrule-soft); overflow: hidden; }
.prog-bar i { display: block; height: 100%; width: calc(var(--done, 0) * 100%); background: var(--laccent); }
.prog-c { opacity: .72; font: 12px ui-monospace, Menlo, monospace; }

/* ---- contents ---- */
.toc-parts { list-style: none; margin: 30px 0 0; padding: 0; display: grid; gap: 18px; }
.toc-parts > li { border: 1px solid var(--lrule-soft); border-radius: 12px; padding: 18px 20px; }
.tp { display: flex; gap: 18px; color: inherit; text-decoration: none; align-items: baseline; }
.tp:hover b { text-decoration: underline; }
.tp-roman { font: 600 26px/1 ui-serif, Georgia, serif; color: var(--laccent); min-width: 2.2em; }
.tp-body b { display: block; color: var(--anatomy-strong); font-size: 17px; margin-bottom: 5px; }
.tp-sub { display: block; font-size: 13.5px; opacity: .78; max-width: 62ch; }
.tp-ch { display: block; font-size: 12px; opacity: .55; margin-top: 7px; }
.tp-soon { font-size: 12.5px; opacity: .55; margin: 10px 0 0; }
.nextpart { margin-top: 18px; }
.nextpart a { color: var(--anatomy-strong); }

/* ---- direct manipulation ---- */
.dragnote { max-width: var(--measure); font-size: 12.5px; opacity: .6; margin: -6px 0 16px; }
.iso-stage { touch-action: none; }
.iso-stage:focus-visible { outline: 2px solid var(--laccent); outline-offset: 3px; border-radius: 8px; }
.iso-stage[data-dragging] { cursor: grabbing; }
.figwrap .iso-stage { cursor: grab; }

/* ---- protocol timeline ---- */
.tl { border: 1px solid var(--lrule-soft); border-radius: 10px; padding: 14px 16px; margin: 0 0 20px;
  max-width: 760px; }
.tl-head { display: flex; gap: 10px; align-items: baseline; margin-bottom: 10px; }
.tl-day { font: 12px ui-monospace, Menlo, monospace; border: 1px solid var(--lrule); border-radius: 999px;
  padding: 2px 9px; color: var(--anatomy-strong); }
.tl-head strong { color: var(--anatomy-strong); font-size: 14.5px; }
.tl input[type=range] { width: 100%; accent-color: var(--laccent); }
.tl-marks { display: flex; gap: 3px; margin: 6px 0 12px; flex-wrap: wrap; }
.tl-mark { font: 11px ui-monospace, Menlo, monospace; padding: 3px 8px; border-radius: 6px; cursor: pointer;
  background: transparent; color: inherit; border: 1px solid var(--lrule-soft); opacity: .6; }
.tl-mark[data-done=true] { opacity: 1; border-color: var(--lrule); }
.tl-mark[aria-current=step] { background: var(--lpanel); border-color: var(--laccent); color: var(--anatomy-strong); }
.tl-body { font-size: 14px; max-width: var(--measure); }
.tl-body p { margin: 0 0 8px; }

/* ---- the detection rack list ---- */
.bay { display: grid; grid-template-columns: 1.6em 1fr auto; gap: 2px 10px; padding: 10px 13px;
  background: var(--anatomy-page); }
.bay-n { font: 12px ui-monospace, Menlo, monospace; opacity: .5; }
.bay-k { color: var(--anatomy-strong); font-size: 13px; font-weight: 600; }
.bay-v { font: 13px ui-monospace, Menlo, monospace; text-align: right; }
.bay-d { grid-column: 2 / -1; font: 11.5px ui-monospace, Menlo, monospace; opacity: .7; }
.bay-l { grid-column: 2 / -1; font-size: 11.5px; opacity: .58; }
.bay-l em { font-style: normal; opacity: .75; }
.bay[data-short=true] .bay-v { color: var(--anatomy-strong); }
.bay[data-fits=true] .bay-n::after { content: " ●"; color: var(--laccent); }
ul.bays { list-style: none; margin: 0; padding: 0; display: grid; gap: 1px;
  background: var(--lrule-soft); border: 1px solid var(--lrule-soft); border-radius: 9px; overflow: hidden; }

/* ---- number and ranking questions ---- */
.quiz-num { display: flex; gap: 8px; align-items: center; margin-top: 10px; flex-wrap: wrap; }
.quiz-num input { font: inherit; font-size: 14px; padding: 9px 11px; width: 10em; border-radius: 8px;
  background: var(--lpanel); color: var(--anatomy-strong); border: 1px solid var(--lrule); }
.quiz-num button { font: inherit; font-size: 13.5px; padding: 9px 15px; border-radius: 8px; cursor: pointer;
  background: var(--lpanel); color: var(--anatomy-strong); border: 1px solid var(--lrule); }
.quiz-num button:hover { border-color: var(--laccent); }
.num-unit { font: 13px ui-monospace, Menlo, monospace; opacity: .7; }
.rank { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; counter-reset: r; }
.rank li { display: flex; gap: 10px; align-items: center; padding: 11px 14px; border-radius: 8px; cursor: grab;
  background: var(--lpanel); border: 1px solid var(--lrule-soft); font-size: 14px; }
.rank li::before { counter-increment: r; content: counter(r); font: 12px ui-monospace, Menlo, monospace;
  opacity: .5; min-width: 1.2em; }
.rank li[data-held] { opacity: .5; border-color: var(--laccent); }
.rank li:focus-visible { outline: 2px solid var(--laccent); outline-offset: 2px; }
.rank-h { opacity: .4; cursor: grab; }
`;
