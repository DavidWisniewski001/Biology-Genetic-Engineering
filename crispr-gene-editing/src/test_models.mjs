import * as M from './models.mjs';
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('  PASS ' + name + (extra ? '  ' + extra : '')); }
  else { fail++; console.log('  FAIL ' + name + (extra ? '  ' + extra : '')); }
}

console.log('\n== Ch.1 nuclease geometry (Table 1, pp. 4-5) ==');
const seq = 'ATGCCGAGAGTGATCCCGGAGGTTTCGAGAAGTCATCTAATAAGGCCACTGTTAGGCACTGACAATTCCGTGGTCCATGGCTGCTCGCAAGG';
const sp = M.findPamSites(seq, 'spcas9', 20);
ok('SpCas9 finds NGG PAM sites', sp.length > 0, sp.length + ' sites');
{
  // Book Fig. 3f, p. 39: CATGCCGAGAGTGATCC|CGGAGG, cut shown before the CGG PAM.
  const s = M.findPamSites('CATGCCGAGAGTGATCCCGGAGG', 'spcas9', 20)[0];
  ok('SpCas9 PAM is 3prime of the protospacer', s.protoEnd === s.pamIndex);
  const g = M.cutGeometry(s, 'spcas9');
  ok('SpCas9 cut is blunt', g.ends === 'blunt' && g.overhang === 0);
  ok('SpCas9 cuts 3 nt upstream of PAM', s.pamIndex - g.topCut === 3, 'cut at ' + g.topCut + ', PAM at ' + s.pamIndex);
}
{
  // Book Fig. 3f, p. 39: Cpf1 TTTCGAGAAGTCATCTAATAAGG|CCACTGTTA
  const s = M.findPamSites('TTTCGAGAAGTCATCTAATAAGGCCACTGTTA', 'cpf1', 23)[0];
  ok('Cpf1 PAM is 5prime of the protospacer', s.protoStart === s.pamIndex + 4);
  const g = M.cutGeometry(s, 'cpf1');
  ok('Cpf1 leaves a 5 nt 5prime overhang', g.overhang === 5);
  ok('Cpf1 cuts 18 nt from the PAM', g.topCut - s.protoStart === 18);
}
ok('GC percent of GGGGCCCC is 100', M.gcPercent('GGGGCCCC') === 100);
ok('GC percent of AAAATTTT is 0', M.gcPercent('AAAATTTT') === 0);
ok('empty spacer does not divide by zero', M.gcPercent('') === 0);
{
  const v = M.mismatchVerdict(3, 20);
  ok('mismatch in seed is poorly tolerated', v.inSeed && !v.tolerated);
  const v2 = M.mismatchVerdict(18, 20);
  ok('mismatch at 5prime end is tolerated', !v2.inSeed && v2.tolerated);
  ok('17 nt truncation still allowed (ref [24])', M.mismatchVerdict(18, 17).truncationOk);
  ok('16 nt truncation flagged', !M.mismatchVerdict(18, 16).truncationOk);
}

console.log('\n== Ch.3 TIDE decomposition (Sects. 3.4-3.5, Notes 9-12, pp. 37-42) ==');
{
  // Clean trace, all indels inside the modelled range: recovery should be near exact.
  const truth = { '0': 34, '-10': 31, '-5': 17, '1': 18 };
  const f = M.tideFit({ trueSpectrum: truth, maxIndel: 10, windowBp: 250, noisePct: 0, seed: 7 });
  ok('clean fit gives R2 above 0.9', f.r2 > 0.9, 'R2=' + f.r2.toFixed(3));
  const err = Object.keys(truth).reduce((m, k) => Math.max(m, Math.abs((f.fitted[k] || 0) - truth[k])), 0);
  ok('recovered spectrum matches the truth within 2 points', err < 2, 'max error ' + err.toFixed(2));
  ok('wild type recovered near 34%', Math.abs(f.wildType - 34) < 2, f.wildType.toFixed(1) + '%');
  ok('overall efficiency = 100 - wild type (Note 12)',
     Math.abs(f.overallEfficiency - (100 - f.wildType)) < 1e-9, f.overallEfficiency.toFixed(1) + '%');
}
{
  // Note 10 and Fig. 3e: an indel larger than the modelled range lowers R2,
  // and widening the range recovers the fit. The book shows R2 0.80 -> 0.94.
  const truth = { '0': 30, '1': 20, '-20': 30, '-5': 20 };
  const narrow = M.tideFit({ trueSpectrum: truth, maxIndel: 10, windowBp: 250, noisePct: 0, seed: 11 });
  const wide   = M.tideFit({ trueSpectrum: truth, maxIndel: 25, windowBp: 250, noisePct: 0, seed: 11 });
  ok('unmodelled -20 indel is reported', narrow.unmodelled.includes(-20));
  ok('narrow indel range lowers R2', narrow.r2 < wide.r2,
     'narrow ' + narrow.r2.toFixed(2) + ' vs wide ' + wide.r2.toFixed(2));
  ok('widening the range restores a reliable fit', wide.r2 > 0.9, 'R2=' + wide.r2.toFixed(3));
}
{
  // Note 15: poor sequence quality lowers R2.
  const truth = { '0': 50, '1': 30, '-3': 20 };
  const clean = M.tideFit({ trueSpectrum: truth, maxIndel: 10, windowBp: 250, noisePct: 0,  seed: 3 });
  const noisy = M.tideFit({ trueSpectrum: truth, maxIndel: 10, windowBp: 250, noisePct: 40, seed: 3 });
  ok('noise lowers R2 (Note 15)', noisy.r2 < clean.r2,
     'clean ' + clean.r2.toFixed(2) + ' vs noisy ' + noisy.r2.toFixed(2));
}
{
  // Note 9: a larger decomposition window gives a more robust estimate.
  const truth = { '0': 40, '1': 35, '-7': 25 };
  let small = 0, big = 0;
  for (let s = 1; s <= 12; s++) {
    const a = M.tideFit({ trueSpectrum: truth, maxIndel: 10, windowBp: 40,  noisePct: 25, seed: s });
    const b = M.tideFit({ trueSpectrum: truth, maxIndel: 10, windowBp: 320, noisePct: 25, seed: s });
    small += Math.abs((a.fitted['1'] || 0) - 35);
    big   += Math.abs((b.fitted['1'] || 0) - 35);
  }
  ok('larger decomposition window is more robust (Note 9)', big < small,
     'mean error 40 bp ' + (small / 12).toFixed(2) + ' vs 320 bp ' + (big / 12).toFixed(2));
}
{
  // Note 11: a diploid clone gives about 50% per mutation.
  const f = M.tideFit({ trueSpectrum: { '-4': 50, '1': 50 }, maxIndel: 10, windowBp: 250, noisePct: 0, seed: 21 });
  ok('diploid clone reads about 50% per allele (Note 11)',
     Math.abs(f.fitted['-4'] - 50) < 2 && Math.abs(f.fitted['1'] - 50) < 2);
  ok('a clone with no wild type reads 100% efficiency', f.overallEfficiency > 98, f.overallEfficiency.toFixed(1) + '%');
}
{
  // Range ends: nothing may reach the screen as NaN or Infinity.
  const edge = [
    { trueSpectrum: { '0': 100 }, maxIndel: 1,  windowBp: 20,  noisePct: 0 },
    { trueSpectrum: { '0': 100 }, maxIndel: 30, windowBp: 400, noisePct: 100 },
    { trueSpectrum: { '0': 1, '10': 99 }, maxIndel: 30, windowBp: 400, noisePct: 100 },
    { trueSpectrum: { '-30': 100 }, maxIndel: 1, windowBp: 20, noisePct: 0 }
  ];
  let clean = true;
  for (const o of edge) {
    const f = M.tideFit({ ...o, seed: 5 });
    if (!isFinite(f.r2) || isNaN(f.r2) || f.r2 < 0 || f.r2 > 1.0001) clean = false;
    if (!isFinite(f.overallEfficiency) || isNaN(f.overallEfficiency)) clean = false;
    for (const k of Object.keys(f.fitted)) if (!isFinite(f.fitted[k])) clean = false;
  }
  ok('no NaN or Infinity at the ends of every range', clean);
}

console.log('\n== Ch.4 IDAA, Table 1 p. 50 ==');
for (const row of M.IDAA_TABLE) {
  const a = M.idaaAnalyse(row);
  ok(row.figure + ': listed out-of-frame does not exceed the book total', a.consistentOof,
     a.listedOutOfFrame + '% listed vs ' + a.bookOutOfFrame + '% book');
  ok(row.figure + ': listed in-frame does not exceed the book in-frame', a.consistentInFrame,
     a.listedInFrame + '% listed vs ' + a.bookInFrame + '% book');
}
{
  const a = M.idaaAnalyse(M.IDAA_TABLE.find(r => r.id === '3a-lower'));
  ok('Fig. 3a (lower): frameshift rule reproduces the book in-frame value exactly',
     a.exactInFrame, 'rule ' + a.listedInFrame + '% vs book ' + a.bookInFrame + '%');
  ok('Fig. 3a (lower): -279 is in frame (279 divisible by 3)', !M.isFrameshift(-279));
  ok('Fig. 3a (lower): -21 is in frame', !M.isFrameshift(-21));
  ok('Fig. 3a (lower): +1 is a frameshift', M.isFrameshift(1));
  ok('amplicon size is WT + indel', a.listed[0].ampliconBp === 431 + 1);
}
{
  const a = M.idaaAnalyse(M.IDAA_TABLE.find(r => r.id === '3c-lower'));
  ok('Fig. 3c (lower): 89.0% edited leaves 11.0% wild type', a.wtRemaining === 11.0, a.wtRemaining + '%');
  ok('Fig. 3c (lower): only 47.5% of edits are out of frame', a.oofShareOfEdits === 47.5, a.oofShareOfEdits + '%');
}
{
  const a = M.idaaAnalyse(M.IDAA_TABLE.find(r => r.id === '3b-upper'));
  ok('Fig. 3b (upper): 87.8% of edits are out of frame', a.oofShareOfEdits === 87.8, a.oofShareOfEdits + '%');
}

console.log('\n== Ch.4 RNP stoichiometry, Sect. 3.5 step 4, p. 56 ==');
{
  const r = M.rnpMix(1, 5);
  ok('1e6 cells at 5:1 gives 100 pmol gRNA and 20 pmol Cas9 (book values)',
     r.grnaPmol === 100 && r.cas9Pmol === 20 && r.matchesBook, r.grnaPmol + ' / ' + r.cas9Pmol + ' pmol');
  ok('2e6 cells scales to 200 / 40 pmol', M.rnpMix(2, 5).grnaPmol === 200 && M.rnpMix(2, 5).cas9Pmol === 40);
  ok('ratio 1:1 gives equal moles', M.rnpMix(1, 1).grnaPmol === M.rnpMix(1, 1).cas9Pmol);
  ok('zero cells gives zero reagent, not NaN', M.rnpMix(0, 5).grnaPmol === 0);
}

console.log('\n== Ch.7 lentiviral titre, Sects. 3.4-3.5, pp. 99-101 ==');
{
  const sc = M.standardCurveCheck();
  ok('1e8 molecules in 8 uL is 1.25e7 per uL (book, step 2)', sc.topPointPerUl === 1.25e7, sc.topPointPerUl.toExponential(2));
  ok('50 ng in 8 uL is 6.25 ng/uL (book, step 4)', sc.gdnaLowPerUl === 6.25);
  ok('100 ng in 8 uL is 12.5 ng/uL (book, step 4)', sc.gdnaHighPerUl === 12.5);
}
{
  // Worked numbers below are added for this lesson; Ch. 7 gives the formulas only.
  const v = M.vectorCopyNumber(2.4e5, 4.8e5);
  ok('VCN = (WPRE / albumin) x 2', Math.abs(v.vcn - 1.0) < 1e-12, 'VCN=' + v.vcn);
  ok('equal WPRE and albumin gives VCN 2', M.vectorCopyNumber(1e5, 1e5).vcn === 2);
  ok('zero albumin is refused, not divided by', M.vectorCopyNumber(1e5, 0).vcn === null);
  const t = M.transductionTitre(2e5, 1.0, 0.1);
  ok('titre = cells x VCN / volume', t.titre === 2e6, t.titre.toExponential(2) + ' TU/mL');
  ok('zero virus volume is refused', M.transductionTitre(2e5, 1, 0).titre === null);
  ok('CFU/mL = colonies / volume', M.cfuPerMl(120, 0.01).cfu === 12000);
  const m = M.moiPlan(2e6, 1e5, 0.2);
  ok('MOI 0.2 on 1e5 cells at 2e6 TU/mL needs 0.01 mL', Math.abs(m.volumeMl - 0.01) < 1e-12, m.volumeMl + ' mL');
  ok('MOI 0.2 sits inside the book range 0.1-0.3 (Sect. 3.8)', m.inBookRange);
  ok('MOI 1.0 sits outside the book range', !M.moiPlan(2e6, 1e5, 1.0).inBookRange);
  ok('at MOI 0.2 single integrations outnumber multiple ones',
     m.pSingle > m.pMultiple, 'single ' + (100 * m.pSingle).toFixed(1) + '% vs multiple ' + (100 * m.pMultiple).toFixed(1) + '%');
  ok('Poisson terms sum to 1', Math.abs(m.pUntransduced + m.pSingle + m.pMultiple - 1) < 1e-12);
  ok('zero titre is refused', M.moiPlan(0, 1e5, 0.2).volumeMl === null);
}

console.log('\n== Ch.5 C-Check, Sects. 3.5-3.6 and Fig. 3, pp. 73-75 ==');
{
  const c = M.cCheckActivity(12, 48);
  ok('activity = EGFP+AsRED+ / AsRED+', Math.abs(c.activity - 25) < 1e-12, c.activity + '%');
  ok('no AsRED+ cells is refused, not divided by', M.cCheckActivity(0, 0).activity === null);
  ok('activity cannot be computed from raw EGFP alone', M.cCheckActivity(12, 24).activity === 50);
  const p = M.cCheckPlate(3);
  ok('plate is 50,000 HEK293T per well in triplicate (Sect. 3.5 step 1)',
     p.cellsPerWell === 50000 && p.wells === 3 && p.format === '24-well');
  ok('molar ratio is 1:1:1 (Sect. 3.5 step 2)', p.molarRatio.includes('1 : 1 : 1'));
}

console.log('\n== Ch.2 choosing a detection method, Sects. 2-8, pp. 17-20 ==');
{
  const row = M.IDAA_TABLE.find((r) => r.id === '3a-lower');   // +1 at 29.3% of 38.3% total
  const drop = M.methodReport(row, 'dropoff');
  const tide = M.methodReport(row, 'tide');
  ok('TIDE reports the sample\'s full editing', Math.abs(tide.pct - 38.3) < 0.05, tide.pct + '%');
  ok('Drop-Off under-reports by exactly the 1 bp events', Math.abs(drop.missed - 29.3) < 0.05,
     'misses ' + drop.missed + '%');
  ok('Drop-Off reports 9.0% where the truth is 38.3%', Math.abs(drop.pct - 9.0) < 0.05,
     drop.pct.toFixed(1) + '% vs ' + drop.truth + '%');
  const hrm = M.methodReport(row, 'hrm');
  ok('HRM gives no percentage, only presence (chapter says it cannot quantify types)',
     hrm.pct === null && hrm.detected === true);
  const sur = M.methodReport(row, 'surrogate');
  ok('a surrogate reporter gives no percentage and no profile', sur.pct === null && sur.profile === null);
  ok('TIDE, IDAA and TA-NGS are the three that return a profile',
     ['tide', 'idaa', 'tangs'].every((id) => M.methodReport(row, id).profile !== null));
  ok('only the Drop-Off assay genotypes mono- vs bi-allelic clones',
     M.DETECTION_METHODS.filter((m) => m.clones).map((m) => m.id).join() === 'dropoff');
  ok('only a surrogate reporter enriches edited cells',
     M.DETECTION_METHODS.filter((m) => m.enriches).map((m) => m.id).join() === 'surrogate');
  ok('seven methods are on the bench', M.DETECTION_METHODS.length === 7);
}
{
  // A sample below the mismatch-endonuclease floor is called as nothing.
  const faint = { id: 'faint', figure: 'invented for this test', cells: 'test', wtBp: 400,
                  total: 3.0, outOfFrame: 2.0, indels: [{ size: -4, pct: 2.0 }, { size: -7, pct: 1.0 }] };
  const mse = M.methodReport(faint, 'mse');
  ok('3% editing falls under the 5% mismatch-endonuclease floor', mse.pct === 0, 'reports ' + mse.pct + '%');
  ok('TIDE still sees it', M.methodReport(faint, 'tide').pct === 3.0);
  ok('a sample with no 1 bp events costs Drop-Off nothing',
     M.methodReport(faint, 'dropoff').missed === 0);
}
{
  ok('need a per-indel profile: TIDE, IDAA and TA-NGS qualify',
     M.DETECTION_METHODS.filter((m) => M.methodFits(m.id, 'profile')).map((m) => m.id).sort().join() === 'idaa,tangs,tide');
  ok('need 1 bp resolution: the Drop-Off assay drops out',
     !M.methodFits('dropoff', 'oneBp') && M.methodFits('idaa', 'oneBp'));
  ok('need the sequence of each indel: only TA-NGS', M.methodFits('tangs', 'sequence') && !M.methodFits('idaa', 'sequence'));
}

console.log('\n== Ch.6 the artificial virus, Sects. 3.3-3.4, pp. 85-88 ==');
{
  const m = M.rrphcMix(5);
  ok('the protocol as printed: 5 µg plasmid, 50 µg PF33, 30 µL RRPH stock',
     m.pfUg === 50 && m.rrphUl === 30 && m.matchesBook);
  ok('30 µL of a 5 µg/µL stock is 150 µg RRPH', m.rrphUg === 150, m.rrphUg + ' µg');
  ok('the mix totals 130 µL', m.totalUl === 130, m.totalUl + ' µL');
  ok('PF33 is 10× the plasmid by mass, RRPH 30×', m.pfPerPlasmid === 10 && m.rrphPerPlasmid === 30);
  const half = M.rrphcMix(2.5);
  ok('halving the plasmid halves everything', half.pfUg === 25 && half.rrphUg === 75 && half.totalUl === 65);
  ok('zero plasmid gives zero reagent, not NaN', M.rrphcMix(0).rrphUg === 0);
}
{
  const core = M.RRPHC_STAGES.find((s) => s.id === 'core');
  const coat = M.RRPHC_STAGES.find((s) => s.id === 'coated');
  ok('the core is 77.5 nm and positively charged', core.diameter === 77.5 && core.zeta > 0);
  ok('the coat takes it to 131.3 nm and flips the charge negative',
     coat.diameter === 131.3 && coat.zeta < 0, coat.zeta + ' mV');
  ok('coating grows the particle by 53.8 nm', Math.abs((coat.diameter - core.diameter) - 53.8) < 0.05);
  ok('only the coated particle lands in the chapter\'s usual 100-200 nm range',
     M.rrphcVerdict('coated').inRange === true && M.rrphcVerdict('core').inRange === false);
  ok('the charge sign is the evidence of wrapping',
     M.rrphcVerdict('coated').negative === true && M.rrphcVerdict('core').negative === false);
  ok('the plasmid stage has no measurement to report', M.rrphcVerdict('plasmid').inRange === null);
}

console.log('\n== Ch.8 fitting CRISPR into AAV, pp. 111-115 ==');
{
  const sp = M.cargoFit([{ kb: M.CAS9_KB.spcas9 }, { kb: 0.6 }, { kb: 0.4 }], false);
  ok('SpCas9 with a promoter and a polyA overruns the 4.8 kb limit',
     !sp.fits && sp.over > 0, sp.total + ' kb vs ' + sp.limit + ' kb');
  const sa = M.cargoFit([{ kb: M.CAS9_KB.sacas9 }, { kb: 0.6 }, { kb: 0.4 }], false);
  ok('SaCas9 with the same extras fits, with room to spare',
     sa.fits && sa.headroom > 0, sa.headroom + ' kb spare');
  ok('SpCas9 alone is 4.1 kb and still fits bare', M.cargoFit([{ kb: 4.1 }], false).fits);
  ok('a gRNA cassette fits a self-complementary vector', M.cargoFit([{ kb: 0.4 }], true).fits);
  ok('no Cas9 fits a self-complementary vector (limit 2.4 kb)',
     !M.cargoFit([{ kb: M.CAS9_KB.sacas9 }], true).fits);
  ok('an empty cargo has the whole limit as headroom', M.cargoFit([], false).headroom === 4.8);
}
{
  for (const ex of M.T7E1_EXAMPLES) {
    const r = M.t7e1Bands(ex.amplicon, ex.bands[0]);
    ok(ex.name + ': predicted bands match the book exactly',
       r.bands[0] === ex.bands[0] && r.bands[1] === ex.bands[1],
       r.bands.join(" + ") + " = " + r.sum + " bp");
  }
  ok('a cut at the midpoint gives two bands that will not resolve',
     M.t7e1Bands(778, 389).resolvable === false);
  ok('a cut outside the amplicon is refused', M.t7e1Bands(778, 0).bands === null);
  ok('AAV2 gives the highest yield per dish of the four serotypes',
     M.AAV_YIELD.slice().sort((a, b) => b.particles - a.particles)[0].serotype === 'AAV2');
}

console.log('\n== Ch.9 planning an electroporation screen, Note 2, p. 133 ==');
{
  const p = M.epPlan(4, 5);
  ok('four buffers and five programs: 1,200,000 cells per tube (book)',
     p.perTube === 1200000, p.perTube.toLocaleString());
  ok('four tubes, 4,800,000 cells in all (book)', p.tubes === 4 && p.total === 4800000 && p.matchesBook,
     p.total.toLocaleString());
  ok('that is 20 conditions plus 4 references', p.conditions === 20);
  ok('one buffer and one program still needs a reference',
     M.epPlan(1, 1).perTube === 400000);
  ok('doubling the programs does not double the cells, because of the reference',
     M.epPlan(1, 10).perTube === 2200000 && M.epPlan(1, 5).perTube === 1200000);
}

console.log('\n== Ch.10 picking clones, Fig. 1 and Sect. 1, pp. 137-152 ==');
{
  ok('the workflow runs seven steps over 28 days',
     M.IPSC_WORKFLOW.length === 7 && M.IPSC_WORKFLOW[6].day === 28);
  ok('days never run backwards', M.IPSC_WORKFLOW.every((s, i, a) => i === 0 || s.day >= a[i - 1].day));
  ok('the chapter routinely gets indels in 40-85% of clones',
     M.IPSC_RATES.indelLo === 40 && M.IPSC_RATES.indelHi === 85);
  const lo = M.coloniesNeeded(M.IPSC_RATES.indelLo, 95);
  const hi = M.coloniesNeeded(M.IPSC_RATES.indelHi, 95);
  ok('at the low end, 6 colonies give 95% confidence of a hit', lo.n === 6, lo.n + ' colonies');
  ok('at the high end, 2 are enough', hi.n === 2, hi.n + ' colonies');
  ok('the harder HDR low end needs more', M.coloniesNeeded(M.IPSC_RATES.hdrLo, 95).n === 9);
  ok('more confidence costs more colonies', M.coloniesNeeded(40, 99).n > M.coloniesNeeded(40, 95).n);
  ok('the recommended number really does reach the confidence asked for',
     lo.chanceWithN >= 0.95 && hi.chanceWithN >= 0.95);
  ok('a zero frequency has no answer', M.coloniesNeeded(0, 95).n === null);
  ok('a certainty needs one colony', M.coloniesNeeded(100, 95).n === 1);
  const c = M.chanceFrom(40, 24);
  ok('a 24-colony plate at 40% is all but certain to contain one',
     c.chance > 0.9999 && Math.abs(c.expected - 9.6) < 0.01, (100 * c.chance).toFixed(2) + '%');
}

console.log('\n== Ch.11 an ssODN that is not cut again, pp. 153-184 ==');
{
  ok('a change inside the PAM blocks re-cutting by itself', M.recutRisk(1, 'other', false).blocksByItself);
  ok('a change within 5 bases of the 3-prime end blocks it too',
     M.recutRisk(6, 'other', false).blocksByItself && M.recutRisk(6, 'other', false).nearThreePrime);
  ok('a change further away does not, and is not blocked without silent mutations',
     !M.recutRisk(15, 'other', false).blocked);
  ok('adding silent mutations rescues the distant change', M.recutRisk(15, 'other', true).blocked);
  ok('mutating the PAM to NAG is the trap the chapter names',
     M.recutRisk(1, 'NAG', false).nagTrap && !M.recutRisk(1, 'NAG', false).blocked);
  ok('NAG stays a trap even with silent mutations added', !M.recutRisk(1, 'NAG', true).blocked);
  ok('the template is about 100 nt', M.SSODN_LEN === 100);
}
{
  const p = M.plateYield(96, M.RNP_CLONE_RATE, M.RNP_SNV_RATE);
  ok('at the chapter\'s best, 94 of 96 wells carry a mutation', p.mutant === 94, p.mutant + ' wells');
  ok('but only 38 carry the single nucleotide change you wanted', p.snv === 38, p.snv + ' wells');
  ok('a half plate halves both', M.plateYield(48, 98, 40).mutant === 47);
}

console.log('\n== Ch.12 reading an OPTiKO genotype, Figs. 3-4, pp. 185-212 ==');
{
  ok('five PCRs are described', M.OPTIKO_PCRS.length === 5);
  const clean = M.optikoVerdict({ locus: false, cas9Int: true, sgrnaInt: true, backbone: false });
  ok('both transgenes in, no locus band, no backbone: a clean clone',
     clean.klass === 'clean' && clean.usable);
  const plus = M.optikoVerdict({ locus: false, cas9Int: true, sgrnaInt: true, backbone: true });
  ok('backbone bands as well: targeted plus random, and still usable (Fig. 4b)',
     plus.klass === 'targeted-plus-random' && plus.usable === true);
  const partial = M.optikoVerdict({ locus: true, cas9Int: true, sgrnaInt: true, backbone: false });
  ok('a locus band means an allele is still wild type, so not usable',
     partial.klass === 'partial' && !partial.usable);
  const half = M.optikoVerdict({ locus: false, cas9Int: true, sgrnaInt: false, backbone: false });
  ok('only one transgene integrated: half the system', half.klass === 'partial' && !half.usable);
  const none = M.optikoVerdict({ locus: true, cas9Int: false, sgrnaInt: false, backbone: false });
  ok('neither transgene: not an OPTiKO clone', none.klass === 'untargeted' && !none.usable);
  ok('the chapter optimised on-target recombination above 90%', M.OPTIKO_ON_TARGET === 90);
}

console.log('\n' + pass + ' passed, ' + fail + ' failed\n');
process.exit(fail ? 1 : 0);
