// Read-only snapshot of a game (ARCHITECTURE_V4 section 3). Never changes the game.
function lerSnapshot(game) {
  const itens = {}, recursos = {}, jobs = {};
  const put = (kind, x, extra) => { itens[kind + ':' + x.name] = Object.assign({ val: x.val !== undefined ? x.val : (x.researched ? 1 : 0), liberado: !!x.unlocked }, extra); };
  for (const b of game.bld.buildingsData) {
    const st = b.stages ? b.stages[b.stage || 0] : b;
    put('b', b, { on: b.on, estagio: b.stage || 0, precos: null, razao: st.priceRatio || b.priceRatio });
  }
  for (const [kind, list] of [['t', game.science.techs], ['p', game.science.policies], ['u', game.workshop.upgrades]])
    for (const x of list) itens[kind + ':' + x.name] = { val: x.researched ? 1 : 0, liberado: !!x.unlocked };
  for (const x of game.religion.religionUpgrades) put('r', x, {});
  for (const r of game.resPool.resources) {
    if (!(r.value > 0 || r.maxValue > 0)) continue;
    const porTick = game.getResourcePerTick(r.name, true);
    recursos[r.name] = { valor: r.value, maximo: r.maxValue || 0, porTick: isFinite(porTick) ? porTick : 0 };
  }
  for (const j of game.village.jobs) if (j.value > 0) jobs[j.name] = j.value;
  const c = game.calendar, val = n => game.resPool.get(n).value;
  // things outside the model's item table that only matter through their effects
  const outros = {};
  for (const [kind, list] of [['z', game.religion.zigguratUpgrades], ['tu', game.religion.transcendenceUpgrades],
    ['sp', game.space.planets.flatMap(p => p.buildings)], ['tm', game.time.chronoforgeUpgrades], ['vs', game.time.voidspaceUpgrades]])
    for (const x of list) if (x.val > 0) outros[kind + ':' + x.name] = x.val;
  const chefe = game.village.leader, nagas = game.diplomacy.get('nagas');
  return {
    schema: 1, outros, tanker: val('tanker'), ironWill: !!game.ironWill, cmbr: game.opts.disableCMBR ? 0 : game.getCMBRBonus(),
    versao: { saveVersion: game.saveVersion || 0 },
    tempo: { tick: c.year * 4000 + c.season * 1000 + Math.floor(c.day) * 10, ano: c.year, estacao: c.season, dia: c.day, festival: c.festivalDays },
    recursos, itens,
    vila: { gatinhos: game.village.getKittens(), maximo: game.village.maxKittens, felicidade: game.village.happiness, empregos: jobs, lider: chefe ? { traco: chefe.trait.name, rank: chefe.rank } : null, embaixadaNagas: nagas ? nagas.embassyLevel : 0 },
    religiao: { fe: val('faith'), worship: game.religion.faith, epifania: game.religion.faithRatio, TT: game.religion.transcendenceTier, obeliscos: game.religion.getTU('blackObelisk').on || 0, ateismo: game.challenges.getChallenge('atheism').on || 0 },
    prestigio: { paragon: val('paragon'), burnedParagon: val('burnedParagon'), karma: val('karma'), perks: game.prestige.perks.filter(p => p.researched).map(p => p.name) },
    desconhecidos: [],
  };
}
module.exports = { lerSnapshot };
