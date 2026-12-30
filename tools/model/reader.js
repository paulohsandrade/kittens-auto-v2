// Read-only snapshot of a game (ARCHITECTURE_V4 section 3). Never changes the game.
// Holy Genocide with every level bought active, as it is after a reset: the housing ratio and the bonus
const hgHousing = (game, u) => u && u.on ? 1 + game.getLimitedDR(u.effects.maxKittensRatio * u.on, 1) : 1;
const hgBonus = (game, u) => u && u.on ? (1 + u.effects.simScalingRatio * u.on) / hgHousing(game, u) : 1;

function lerSnapshot(game) {
  const itens = {}, recursos = {}, jobs = {};
  const put = (kind, x, extra) => { itens[kind + ':' + x.name] = Object.assign({ val: x.val !== undefined ? x.val : (x.researched ? 1 : 0), liberado: !!x.unlocked }, extra); };
  for (const b of game.bld.buildingsData) {
    const st = b.stages ? b.stages[b.stage || 0] : b;
    put('b', b, { on: b.on, estagio: b.stage || 0, precos: null, razao: st.priceRatio || b.priceRatio });
    if (b.isAutomationEnabled === false) itens['b:' + b.name].auto = false;   // the player switched its automation off
  }
  for (const [kind, list] of [['t', game.science.techs], ['p', game.science.policies], ['u', game.workshop.upgrades]])
    for (const x of list) itens[kind + ':' + x.name] = { val: x.researched ? 1 : 0, liberado: !!x.unlocked };
  for (const x of game.religion.religionUpgrades) put('r', x, {});
  for (const x of game.religion.transcendenceUpgrades) put('c', x, {});   // Cryptotheology
  for (const x of game.religion.zigguratUpgrades) put('z', x, {});
  for (const x of game.religion.pactsManager.pacts) if (x.name.startsWith('pactOf') || x.name === 'payDebt') put('a', x, {});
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
  const chefe = game.village.leader, nagas = game.diplomacy.get('nagas'), anarquia = game.challenges.getChallenge('anarchy');
  // per kitten with a job: [skill xp in that job, rank, is the leader]
  const oficios = {};
  for (const k of game.village.sim.kittens) if (k.job) (oficios[k.job] = oficios[k.job] || []).push([k.skills[k.job] || 0, k.rank, k.isLeader ? 1 : 0, k.engineerSpeciality || '']);
  const desafio = n => { const d = game.challenges.getChallenge(n); return { on: (d && d.on) || 0, ativo: !!(d && d.active), pesquisado: !!(d && d.researched) }; };
  return {
    desafios: { energia: desafio('energy'), inverno: desafio('winterIsComing'), ceuNegro: desafio('blackSky').ativo },
    espaco: { rota: game.getEffect('routeSpeed') || 1,
      programas: Object.fromEntries(game.space.programs.map(x => [x.name, x.val || 0])),
      planetas: Object.fromEntries(game.space.planets.map(x => [x.name, { chegou: !!x.reached, dias: x.routeDays }])) },
oficinaTravada: !!game.bld.get('steamworks').jammed,
    schema: 1, outros, tanker: val('tanker'), poluicao: Object.assign({ cathPollution: game.bld.cathPollution || 0, dissipacao: game.bld.pollutionEffects.pollutionDissipationRatio || 0 }, game.bld.pollutionEffects), ironWill: !!game.ironWill, cmbr: game.opts.disableCMBR ? 0 : game.getCMBRBonus(),
    versao: { saveVersion: game.saveVersion || 0 },
    tempo: { tick: c.year * 4000 + c.season * 1000 + Math.floor(c.day) * 10, ano: c.year, estacao: c.season, dia: c.day, festival: c.festivalDays },
    recursos, itens,
    // races: known or not, base standing, standing from policies (phantom tradeposts), embassy level
    racas: Object.fromEntries(game.diplomacy.races.map(x => [x.name, { aberta: !!x.unlocked, standing: x.standing || 0, politica: game.diplomacy.calculateStandingFromPolicies(x.name, game) || 0, embaixada: x.embassyLevel || 0, preco: x.embassyPrices ? x.embassyPrices[0].val : 0,
      // what a trade takes and gives, to work out its cost and gain (diplomacy.js tradeImpl)
      energia: x.energy || 0, duracao: x.duration || 0, efeitoEmbaixada: game.ironWill ? .0025 : .01,
      bonus: game.diplomacy.calculateTradeBonusFromPolicies(x.name, game) + game.challenges.getChallenge('pacifism').getTradeBonusEffect(game),
      compra: x.buys && x.buys[0] ? { nome: x.buys[0].name, val: x.buys[0].val } : null,
      vendas: (x.sells || []).map(v => ({ nome: v.name, valor: v.value, chance: v.chance, nivel: v.minLevel || 0,
        estacoes: ['spring', 'summer', 'autumn', 'winter'].map(k => (v.seasons && v.seasons[k]) || 0),
        liberado: !!(game.resPool.get(v.name).unlocked || v.name === 'coal' || v.name === 'uranium' || x.name === 'leviathans') })) }])),
    lagartosNeutros: !!game.science.getPolicy('lizardRelationsDiplomats').researched,
    karmaKittens: game.karmaKittens || 0,
    marcadores: game.religion.getZU('marker').getEffectiveValue(game) || 0,
    frenesi: !!game.science.getPolicy('feedingFrenzy').researched,
    embaixadasFalsas: game.getEffect('embassyFakeBought') || 0,
    embaixadaNeutra: game.getEffect('neutralRaceEmbassyStanding') || 0,
    vila: { gatinhos: game.village.getKittens(), maximo: game.village.maxKittens, felicidade: game.village.happiness, empregos: jobs, oficios, anarquia: { ativa: !!game.challenges.isActive('anarchy'), vezes: (anarquia && anarquia.on) || 0 }, embaixadaAranhas: game.diplomacy.get('spiders').embassyLevel || 0, ciclo: game.calendar.cycleYear || 0, cicloIdx: game.calendar.cycle || 0, mapa: (game.village.map && game.village.map.villageLevel) || 0, lider: chefe ? { traco: chefe.trait.name, rank: chefe.rank } : null,embaixadaNagas: nagas ? nagas.embassyLevel : 0 },
    religiao: { fe: val('faith'), worship: game.religion.faith, epifania: game.religion.faithRatio, TT: game.religion.transcendenceTier, obeliscos: game.religion.getTU('blackObelisk').on || 0, ateismo: game.challenges.getChallenge('atheism').on || 0, ateismoAtivo: !!game.challenges.isActive('atheism'),
      // Holy Genocide: bonus now, and after a reset (all the levels bought count then)
      // necrocorns: progress towards the next one; Black Sky reward on the markers (0 while that challenge runs)
      corrupcao: game.religion.corruption || 0, ceuNegro: game.getEffect('corruptionBoostRatioChallenge') || 0,
      // pacts: necrocorn debt (weakens the Black Pyramid) and the fractured punishment
      deficit: game.religion.pactsManager.necrocornDeficit || 0, fraturado: !!game.religion.getPact('fractured').on, simScaling: game.getEffect('simScalingRatio') || 0,
      hg: game.religion.getHGScalingBonus(),hgReset: hgBonus(game, game.religion.getTU('holyGenocide')),
      mkR: 1 + game.getLimitedDR(game.getEffect('maxKittensRatio'), 1), mkRReset: hgHousing(game, game.religion.getTU('holyGenocide')) },
    prestigio: { paragon: val('paragon'), burnedParagon: val('burnedParagon'), karma: val('karma'), perks: game.prestige.perks.filter(p => p.researched).map(p => p.name) },
    desconhecidos: [],
  };
}
module.exports = { lerSnapshot };
