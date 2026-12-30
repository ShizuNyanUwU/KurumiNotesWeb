export type Locale = 'en' | 'ja' | 'zh' | 'ko';

export const SUPPORTED_LOCALES: { code: Locale; label: string; nativeLabel: string }[] = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'ja', label: 'Japanese', nativeLabel: '日本語' },
  { code: 'zh', label: 'Chinese', nativeLabel: '简体中文' },
  { code: 'ko', label: 'Korean', nativeLabel: '한국어' },
];

export interface WebStringTable {
  dbSetupTitle: string;
  dbOneClickBtn: string;
  dbDownloadBtn: string;
  dbRedownloadBtn: string;
  dbCheckUpdateBtn: string;
  dbCheckingUpdate: string;
  dbUpToDate: string;
  dbUpdateAvailable: string;
  dbDropZoneTitle: string;
  dbDropZoneHint: string;
  dbSelectFileBtn: string;
  dbCorsNoticeTitle: string;
  dbCorsNoticeBody: string;
  dbManualLinksLabel: string;
  dbProxyLabel: string;
  dbProxyPlaceholder: string;
  dbProxyHint: string;
  dbImageCdnLabel: string;
  dbImageCdnHint: string;
  dbPhaseDownloading: string;
  dbPhaseDecompressing: string;
  dbPhaseOpening: string;
  dbCachedBadge: string;
  dbNotLoaded: string;
  dbClearCache: string;
  dbCacheCleared: string;
  dbStatsVersion: string;
  dbStatsSize: string;
  dbStatsTables: string;
  dbStatsUnits: string;
  dbStatsSource: string;
  dbStatsUpdated: string;
  dbLoadedFromCache: string;
  dbLoadedSuccessfully: string;
  navGroupCharacters: string;
  navGroupEquipment: string;
  navGroupPve: string;
  navGroupSystem: string;
  navMore: string;
  themeLabel: string;
  themeSystem: string;
  themeLight: string;
  themeDark: string;
  serverJpNinon: string;
  serverJpNinonHint: string;
  serverJp: string;
  serverCn: string;
  proxyRequiredHint: string;
  clearLogs: string;
  copyLogs: string;
  logsCopied: string;
  noLogs: string;
  searchPlaceholder: string;
  dbDiagnosticsTitle: string;
  sampleTablesLabel: string;
  dbManagerTitle: string;
  openSettings: string;
  recommended: string;
  unknownError: string;
  close: string;
  dbOtherServersLink: string;
  dbSwitchToNinon: string;
  dbOrDivider: string;
  updateModalTitle: string;
  updateModalMessage: string;
  updateNowBtn: string;
  updateLaterBtn: string;
  allFilter: string;
  positionFront: string;
  positionMid: string;
  positionBack: string;
  attackPhys: string;
  attackMag: string;
  onlySixStar: string;
  includeExSkill: string;
  targetEnemyLevel: string;
  equipAllMax: string;
  equipAllEmpty: string;
  noResults: string;
  backToList: string;
  loadingData: string;
  profileBtn: string;
  analyzeBtn: string;
  minionBtn: string;
  castTimeLabel: string;
  skillLevelLabel: string;
  critRateLabel: string;
  hpAbsorbLabel: string;
  physDmgCutLabel: string;
  magDmgCutLabel: string;
  ehpPhysLabel: string;
  ehpMagLabel: string;
  tpUpRateLabel: string;
  tpRetainLabel: string;
  hpRecoveryLabel: string;
  sortReleaseDate: string;
  sortPosition: string;
  sortName: string;
  talentAll: string;
  talentFire: string;
  talentWater: string;
  talentWind: string;
  talentLight: string;
  talentDark: string;
  rankEquipTitle: string;
  uniqueEquip1Title: string;
  uniqueEquip2Title: string;
  loveLevelLabel: string;
  updatingDbToast: string;
  attackPatternTitle: string;
  attackPatternInitial: string;
  attackPatternLoop: string;
  craftTreeTitle: string;
  leafMaterialsTitle: string;
  usedByCharasTitle: string;
  findDropQuestsBtn: string;
  restoreLastSelection: string;
  clearSelection: string;
  selectedCount: string;
  groupAndTitle: string;
  groupAndOrTitle: string;
  groupOrTitle: string;
  questNormal: string;
  questHard: string;
  questVeryHard: string;
  totalOddsLabel: string;
  rankFromLabel: string;
  rankToLabel: string;
  swapRanks: string;
  enhanceLevelLabel: string;
  rarityAll: string;
  selectEquipmentHint: string;
  loadingQuests: string;
  noDropsFound: string;
  noSelectedItems: string;
  searchQuestsBtn: string;
  staminaLabel: string;
  requireLevelLabel: string;
  salePriceLabel: string;
  craftableBadge: string;
  dropTabHint: string;
  multiTargetBadge: string;
  partsCount: string;
  targetPartsTitle: string;
  partLabel: string;
  partBreakHp: string;
  parentRawZeroHint: string;
  totalBossHp: string;
  virtualHpLabel: string;
  scoreMultiplier: string;
  lapRange: string;
  phaseLabel: string;
  bossOrderLabel: string;
  showAllPeriods: string;
  limitPeriodsBtn: string;
  resistancesTitle: string;
  resistImmune: string;
  resistShowAll: string;
  resistNonZeroOnly: string;
  enemyMinionsTitle: string;
  ubCoolTimeLabel: string;
  waveEnemiesTitle: string;
  calendarOngoing: string;
  calendarUpcoming: string;
  calendarLongRunning: string;
  calendarToday: string;
  calendarNoEvents: string;
  calendarEndsIn: string;
  calendarStartsIn: string;
  calendarAllTypes: string;
  calendarSecretDungeon: string;
  loadingPve: string;
  noPveData: string;
  spEventSre: string;
  spEventLegion: string;
  spEventKaiser: string;
  floorLabel: string;
  difficultyLabel: string;
  modeLabel: string;
  openEnemyDetails: string;
  exprValues: string;
  exprFormulas: string;
  exprOriginal: string;
  campHalfStamina: string;
  campAttemptsPlus: string;
  campBonusPlus: string;
  campRewardX: string;
  campSecretDungeon: string;
  campDeepQuest: string;
  campAbyssRaid: string;
  campLabyrinth: string;
  campStoryEvent: string;
  campRevivalEvent: string;
  campSideStory: string;
  campSpecialMode: string;
  campQuestMode: string;
  damageCutPhysFlat: string;
  damageCutMagFlat: string;
  damageCutAllFlat: string;
  patternLabel: string;
  envMagicDust: string;
  envAbsoluteIce: string;
  envCursedFlame: string;
  modAddRemainTp: string;
  modAddDebuffTypes: string;
  modMulDamagedCount: string;
  modMulOmemeCount: string;
  ifTimeBelowTrue: string;
  ifTimeBelowFalse: string;
  ifHigherAtkAllyTrue: string;
  ifHigherAtkAllyFalse: string;
  ifBarrierCountTrue: string;
  ifBarrierCountFalse: string;
  ifPhysBarrierTrue: string;
  ifPhysBarrierFalse: string;
  ifMagBarrierTrue: string;
  ifMagBarrierFalse: string;
  ifDebuffCountTrue: string;
  ifDebuffCountFalse: string;
  ifHpFullTrue: string;
  ifHpFullFalse: string;
  ifHpAtLeastTrue: string;
  ifHpAtLeastFalse: string;
  ifTargetIsPhysTrue: string;
  ifTargetIsPhysFalse: string;
  ifFieldNotActive: string;
  auraPhysDmgDealt: string;
  auraMagDmgDealt: string;
  auraBuffEnhance: string;
  auraDebuffEnhance: string;
  ifAuraRaised: string;
  ifAuraLowered: string;
  ifAuraUnknownRaised: string;
  ifAuraUnknownLowered: string;
  ifSlowed: string;
  ailmentCrystallize: string;
  ifAilmentState: string;
  ifElementTrue: string;
  ifElementFalse: string;
  ifTargetIsPhysCountTrue: string;
  ifTargetIsPhysCountFalse: string;
  ifTargetIsMagCountTrue: string;
  ifTargetIsMagCountFalse: string;
  passiveSealUb: string;
  passiveSealTarget: string;
  dispelStatBuff: string;
  dispelStatDebuff: string;
  dispelSpecified: string;
  ailmentStrongStun: string;
  dotBlackFlame: string;
  dotBoundaryThunder: string;
  dotAbsoluteAcedia: string;
  dotSacredLight: string;
  dotFrostbite: string;
  dotFrostErosion: string;
  noDamageEvadeBoth: string;
  triggerOnTargetAction: string;
  triggerOnEnemyEvent: string;
  loopTriggerOnControl: string;
  targetLowestDef: string;
  targetLowestMagicDef: string;
  targetHighestMagicAtkExceptSelf: string;
  targetHighestPhysAtkExceptSelf: string;
  targetMarkedId: string;
  targetWithMarkId: string;
  targetElemFire: string;
  targetElemWater: string;
  targetElemWind: string;
  targetElemLight: string;
  targetElemDark: string;
  targetElemFireExceptSelf: string;
  targetElemWaterExceptSelf: string;
  targetElemWindExceptSelf: string;
  targetElemLightExceptSelf: string;
  targetElemDarkExceptSelf: string;
  actDisableUb: string;
  actChangeSearchArea: string;
  actUntargetable: string;
  actAilmentGroupCharmConfuse: string;
  actAilmentGroupId: string;
  actAbnormalImmunity: string;
  actMaxTimesSuffix: string;
  actTriggerOnBuff: string;
  actTriggerOnCrit: string;
  actTriggerOnOther: string;
  actSealCounterGuard1: string;
  actSealCounterGuard2: string;
  actAuraByMark: string;
  actAttachment: string;
  actEndure: string;
  actDeathTrigger: string;
  actDeathTriggerZombie: string;
  actDefIgnore: string;
  actDefIgnoreRemove: string;
  actFrontGuardDmgCut: string;
  actAllyShield: string;
  actMarkUntargetable: string;
  actExtendDot: string;
  actConvertDmgToDot: string;
  actHarmony: string;
  actDamageBoost: string;
  actUbTriggerSeal: string;
  actPursuit: string;
  actEnemyEffect109: string;
  actEnemyEffect110: string;
  actEnemyEffect112: string;
  actEnemyEffect117: string;
  actEnemyEffect119: string;
  actEnemyTrigger127: string;
  actEnemyUbDamageUp: string;
  actExEquipBattleStart: string;
  actExEquipTimeTrigger: string;
  searchUnitNameOnly: string;
  searchExcludeAltName: string;
  appIconLabel: string;
  appIconChangeBtn: string;
  appIconResetBtn: string;
  appIconPickerTitle: string;
  appIconNeedDbHint: string;
  appIconDefaultName: string;
  rfBadgeActive: string;
  rfBadgeHint: string;
  elementalWeaknessLabel: string;
  roleAll: string;
  roleAttacker: string;
  roleBreaker: string;
  roleBuffer: string;
  roleDebuffer: string;
  roleBooster: string;
  roleHealer: string;
  roleTank: string;
  roleJammer: string;
  availabilityAll: string;
  limitedBadge: string;
  permanentBadge: string;
  navDeepQuest: string;
  navAbyssRaid: string;
  navLabyrinth: string;
  battleEffectsLabel: string;
  knightRankLabel: string;
  limitTimeLabel: string;
  scoreRateLabel: string;
  vanguardLabel: string;
  labyrinthBoss: string;
  labyrinthHell: string;
  labyrinthExtreme: string;
  labyrinthNormal: string;
  waveRepeatsLabel: string;
  unDebuffableDefLabel: string;
  unDebuffableMagicDefLabel: string;
  unDebuffableDefShort: string;
  minDmgCutLabel: string;
}

export const WEB_STRINGS: Record<Locale, WebStringTable> = {
  en: {
    dbSetupTitle: 'Load Game Database',
    dbOneClickBtn: 'Download Database',
    dbDownloadBtn: 'Download Database',
    dbRedownloadBtn: 'Re-download DB',
    dbCheckUpdateBtn: 'Check Update',
    dbCheckingUpdate: 'Checking version...',
    dbUpToDate: 'Database is up to date',
    dbUpdateAvailable: 'New version available',
    dbDropZoneTitle: 'Drop .db or .db.br file here',
    dbDropZoneHint: 'Supports both compressed Brotli (.db.br) and raw SQLite (.db) files.',
    dbSelectFileBtn: 'Choose Local File',
    dbCorsNoticeTitle: 'CORS Restriction for Direct Fetch',
    dbCorsNoticeBody:
      'This server does not send browser CORS headers. Either download the file below and drop it here, or configure a CORS Proxy URL.',
    dbManualLinksLabel: 'Manual download links:',
    dbProxyLabel: 'CORS Proxy URL (Optional)',
    dbProxyPlaceholder: 'https://your-worker.workers.dev/?url=',
    dbProxyHint:
      'Deploy worker-proxy/cloudflare-worker.js to enable direct downloads for JP & CN.',
    dbImageCdnLabel: 'Image CDN Base URL',
    dbImageCdnHint: 'Base URL for unit/skill/equipment WebP icons and cards.',
    dbPhaseDownloading: 'Downloading database...',
    dbPhaseDecompressing: 'Decompressing Brotli...',
    dbPhaseOpening: 'Opening SQLite & caching...',
    dbCachedBadge: 'Ready',
    dbNotLoaded: 'No DB loaded',
    dbClearCache: 'Clear Cache',
    dbCacheCleared: 'Cached database removed.',
    dbStatsVersion: 'TruthVersion',
    dbStatsSize: 'DB Size',
    dbStatsTables: 'Tables',
    dbStatsUnits: 'Units',
    dbStatsSource: 'Source',
    dbStatsUpdated: 'Updated',
    dbLoadedFromCache: 'Loaded from IndexedDB cache.',
    dbLoadedSuccessfully: 'Database loaded and cached successfully.',
    navGroupCharacters: 'Characters',
    navGroupEquipment: 'Equipment & Build',
    navGroupPve: 'PvE & Events',
    navGroupSystem: 'System',
    navMore: 'Menu',
    themeLabel: 'Theme',
    themeSystem: 'System',
    themeLight: 'Light',
    themeDark: 'Dark',
    serverJpNinon: 'JP (Ninon)',
    serverJpNinonHint: 'Direct download supported (CORS)',
    serverJp: 'JP (Estertion / Wthee)',
    serverCn: 'CN (Estertion / Wthee)',
    proxyRequiredHint: 'Needs proxy or local file',
    clearLogs: 'Clear Logs',
    copyLogs: 'Copy All',
    logsCopied: 'Logs copied to clipboard',
    noLogs: 'No log entries yet.',
    searchPlaceholder: 'Search...',
    dbDiagnosticsTitle: 'Database Diagnostics',
    sampleTablesLabel: 'Loaded tables',
    dbManagerTitle: 'Database Management',
    openSettings: 'Open Settings',
    recommended: 'Recommended',
    unknownError: 'An unexpected error occurred.',
    close: 'Close',
    dbOtherServersLink: 'Other servers & local file import in Settings',
    dbSwitchToNinon: 'Switch to JP (Ninon)',
    dbOrDivider: 'or load from your device',
    updateModalTitle: 'Database Update Available',
    updateModalMessage: 'A newer game database version is available. Would you like to update now or continue browsing the current version?',
    updateNowBtn: 'Update Now',
    updateLaterBtn: 'Later',
    allFilter: 'All',
    positionFront: 'Front',
    positionMid: 'Mid',
    positionBack: 'Back',
    attackPhys: 'Physical',
    attackMag: 'Magical',
    onlySixStar: '6★ Only',
    includeExSkill: 'Include EX Skill',
    targetEnemyLevel: 'Target Enemy Level',
    equipAllMax: 'Max All',
    equipAllEmpty: 'Clear All',
    noResults: 'No matching characters found.',
    backToList: 'Back',
    loadingData: 'Loading character data...',
    profileBtn: 'Profile',
    analyzeBtn: 'Analyze',
    minionBtn: 'Minion',
    castTimeLabel: 'Cast',
    skillLevelLabel: 'Skill Lv',
    critRateLabel: 'Crit Rate',
    hpAbsorbLabel: 'HP Absorb',
    physDmgCutLabel: 'Phys DMG Cut',
    magDmgCutLabel: 'Mag DMG Cut',
    ehpPhysLabel: 'Effective Phys HP',
    ehpMagLabel: 'Effective Mag HP',
    tpUpRateLabel: 'TP Up Rate',
    tpRetainLabel: 'TP Retain',
    hpRecoveryLabel: 'HP Recovery',
    sortReleaseDate: 'Release / ID',
    sortPosition: 'Position',
    sortName: 'Name',
    talentAll: 'All Elements',
    talentFire: 'Fire',
    talentWater: 'Water',
    talentWind: 'Wind',
    talentLight: 'Light',
    talentDark: 'Dark',
    rankEquipTitle: 'Rank Equipment',
    uniqueEquip1Title: 'Unique Equipment 1',
    uniqueEquip2Title: 'Unique Equipment 2',
    loveLevelLabel: 'Bond Lv',
    updatingDbToast: 'Updating database...',
    attackPatternTitle: 'Attack Pattern',
    attackPatternInitial: 'Initial',
    attackPatternLoop: 'Loop',
    craftTreeTitle: 'Craft Recipe Tree',
    leafMaterialsTitle: 'Total Base Materials',
    usedByCharasTitle: 'Used By Characters',
    findDropQuestsBtn: 'Find Drop Quests',
    restoreLastSelection: 'Restore Last',
    clearSelection: 'Clear',
    selectedCount: 'Selected',
    groupAndTitle: 'All Match (AND)',
    groupAndOrTitle: 'Partial Match (AND-OR)',
    groupOrTitle: 'Single Match (OR)',
    questNormal: 'Normal',
    questHard: 'Hard',
    questVeryHard: 'Very Hard',
    totalOddsLabel: 'Total Odds',
    rankFromLabel: 'Rank From',
    rankToLabel: 'Rank To',
    swapRanks: 'Swap Ranks',
    enhanceLevelLabel: 'Enhance Lv',
    rarityAll: 'All Rarity',
    selectEquipmentHint: 'Select an equipment item to inspect stats, recipe tree, and usage.',
    loadingQuests: 'Loading quest drop tables...',
    noDropsFound: 'No quests found dropping the selected items.',
    noSelectedItems: 'Select one or more equipments/fragments to find optimal quests.',
    searchQuestsBtn: 'Search Quests',
    staminaLabel: 'Stamina',
    requireLevelLabel: 'Req Lv',
    salePriceLabel: 'Sale Price',
    craftableBadge: 'Craftable',
    dropTabHint: 'Click items to select multiple equipments or fragments, then search optimal quests.',
    multiTargetBadge: 'Multi-Target',
    partsCount: 'Parts',
    targetPartsTitle: 'Target Parts Breakdown',
    partLabel: 'Part',
    partBreakHp: 'Break HP',
    parentRawZeroHint: 'Per-part values from enemy_m_parts (parent body row is 0).',
    totalBossHp: 'Total HP',
    virtualHpLabel: 'Virtual HP',
    scoreMultiplier: 'Score',
    lapRange: 'Lap',
    phaseLabel: 'Phase',
    bossOrderLabel: 'Boss',
    showAllPeriods: 'Show All Seasons',
    limitPeriodsBtn: 'Latest 13',
    resistancesTitle: 'Ailment Resistances',
    resistImmune: 'Immune',
    resistShowAll: 'Show All',
    resistNonZeroOnly: 'Non-Zero Only',
    enemyMinionsTitle: 'Summoned Minions',
    ubCoolTimeLabel: 'UB CD',
    waveEnemiesTitle: 'Wave Enemies',
    calendarOngoing: 'Ongoing',
    calendarUpcoming: 'Upcoming',
    calendarLongRunning: 'Long-Running / Permanent',
    calendarToday: 'Today',
    calendarNoEvents: 'No events scheduled on this day.',
    calendarEndsIn: 'Ends in',
    calendarStartsIn: 'Starts in',
    calendarAllTypes: 'All Types',
    calendarSecretDungeon: 'SP Dungeon',
    loadingPve: 'Loading PvE data...',
    noPveData: 'No data available in this database.',
    spEventSre: 'SRE Raid',
    spEventLegion: 'Legion War',
    spEventKaiser: 'Kaiser Insight',
    floorLabel: 'Floor',
    difficultyLabel: 'Difficulty',
    modeLabel: 'Mode',
    openEnemyDetails: 'View Details',
    exprValues: 'Values',
    exprFormulas: 'Formulas',
    exprOriginal: 'Original',
    campHalfStamina: 'Half Stamina (-50%)',
    campAttemptsPlus: 'Attempts +%s',
    campBonusPlus: 'Bonus +%s',
    campRewardX: 'Reward ×%s',
    campSecretDungeon: 'SP Dungeon ',
    campDeepQuest: 'Deep Quest ',
    campAbyssRaid: 'Abyss Raid ',
    campLabyrinth: 'Dawn Labyrinth ',
    campStoryEvent: 'Story Event ',
    campRevivalEvent: 'Rerun Event ',
    campSideStory: 'Side Story ',
    campSpecialMode: 'Special Mode ',
    campQuestMode: 'Quest ',
    damageCutPhysFlat: 'Reduces Physical Damage taken by %2$s by [%1$s] for [%3$s]s.',
    damageCutMagFlat: 'Reduces Magic Damage taken by %2$s by [%1$s] for [%3$s]s.',
    damageCutAllFlat: 'Reduces All Damage taken by %2$s by [%1$s] for [%3$s]s.',
    patternLabel: 'Pattern',
    envMagicDust: 'Magic Dust',
    envAbsoluteIce: 'Absolute Ice',
    envCursedFlame: 'Cursed Flame',
    modAddRemainTp: 'Raises Parameter %2$d of [Action %3$d] by [%1$s × Remaining TP].',
    modAddDebuffTypes: 'Raises Parameter %2$d of [Action %3$d] by [%1$s × Number of Debuff Types on %4$s].',
    modMulDamagedCount: 'Multiplies Parameter %2$d of [Action %3$d] by [%1$s × Number of Targets damaged].',
    modMulOmemeCount: 'Multiplies Parameter %2$d of [Action %3$d] by [%1$s × Omeme-chan Count].',
    ifTimeBelowTrue: 'If remaining battle time is under [%2$d]s, performs [Action %1$d]. ',
    ifTimeBelowFalse: 'If remaining battle time is [%2$d]s or more, performs [Action %1$d].',
    ifHigherAtkAllyTrue: 'If an ally has higher Physical Attack than Self, performs [Action %1$d]. ',
    ifHigherAtkAllyFalse: 'If no ally has higher Physical Attack than Self, performs [Action %1$d].',
    ifBarrierCountTrue: 'If %2$s has [%3$d] or more active barrier(s), performs [Action %1$d]. ',
    ifBarrierCountFalse: 'If %2$s has fewer than [%3$d] active barrier(s), performs [Action %1$d].',
    ifPhysBarrierTrue: 'If %2$s has a Physical Nullify/Absorb barrier, performs [Action %1$d]. ',
    ifPhysBarrierFalse: 'If %2$s does not have a Physical Nullify/Absorb barrier, performs [Action %1$d].',
    ifMagBarrierTrue: 'If %2$s has a Magic Nullify/Absorb barrier, performs [Action %1$d]. ',
    ifMagBarrierFalse: 'If %2$s does not have a Magic Nullify/Absorb barrier, performs [Action %1$d].',
    ifDebuffCountTrue: 'If %2$s has [%3$d] or more debuff type(s), performs [Action %1$d]. ',
    ifDebuffCountFalse: 'If %2$s has fewer than [%3$d] debuff type(s), performs [Action %1$d].',
    ifHpFullTrue: 'If HP of %2$s is full (100%%), performs [Action %1$d]. ',
    ifHpFullFalse: 'If HP of %2$s is not full, performs [Action %1$d].',
    ifHpAtLeastTrue: 'If HP of %2$s is [%3$d%%] or more, performs [Action %1$d]. ',
    ifHpAtLeastFalse: 'If HP of %2$s is below [%3$d%%], performs [Action %1$d].',
    ifTargetIsPhysTrue: 'If %2$s is a Physical attacker, performs [Action %1$d]. ',
    ifTargetIsPhysFalse: 'If %2$s is not a Physical attacker, performs [Action %1$d].',
    ifFieldNotActive: 'If a specific field is not active, performs [Action %1$d].',
    auraPhysDmgDealt: 'Physical Damage Dealt',
    auraMagDmgDealt: 'Magic Damage Dealt',
    auraBuffEnhance: 'Buff Enhancement',
    auraDebuffEnhance: 'Debuff Enhancement',
    ifAuraRaised: 'having its %1$s raised',
    ifAuraLowered: 'having its %1$s lowered',
    ifAuraUnknownRaised: 'having stat #%1$d raised',
    ifAuraUnknownLowered: 'having stat #%1$d lowered',
    ifSlowed: 'slowed',
    ailmentCrystallize: 'Crystallize',
    ifAilmentState: 'afflicted with %1$s',
    ifElementTrue: 'If %2$s is %3$s element, performs [Action %1$d]. ',
    ifElementFalse: 'If %2$s is not %3$s element, performs [Action %1$d].',
    ifTargetIsPhysCountTrue: 'If there are at least [%3$d] Physical attacker(s) among %2$s, performs [Action %1$d]. ',
    ifTargetIsPhysCountFalse: 'If there are fewer than [%3$d] Physical attacker(s) among %2$s, performs [Action %1$d].',
    ifTargetIsMagCountTrue: 'If there are at least [%3$d] Magical attacker(s) among %2$s, performs [Action %1$d]. ',
    ifTargetIsMagCountFalse: 'If there are fewer than [%3$d] Magical attacker(s) among %2$s, performs [Action %1$d].',
    passiveSealUb: 'Union Burst',
    passiveSealTarget: 'the target',
    dispelStatBuff: '%1$s buffs',
    dispelStatDebuff: '%1$s debuffs',
    dispelSpecified: 'specified status effects',
    ailmentStrongStun: 'Strong Stun',
    dotBlackFlame: 'Black Flame',
    dotBoundaryThunder: 'Boundary Thunder',
    dotAbsoluteAcedia: 'Absolute Acedia',
    dotSacredLight: 'Sacred Purifying Light',
    dotFrostbite: 'Frostbite',
    dotFrostErosion: 'Frost Erosion',
    noDamageEvadeBoth: 'Makes %1$s evade Physical and Magic attacks for [%2$s]s.',
    triggerOnTargetAction: 'Trigger: %1$d%% chance of activating on target action.',
    triggerOnEnemyEvent: 'Trigger: %1$d%% chance of activating when an enemy is defeated or acts.',
    loopTriggerOnControl: 'Condition: [%1$s%%] chance of performing [Action %2$d] when incapacitated or knocked back within [%3$s]s.',
    targetLowestDef: 'the lowest P.DEF',
    targetLowestMagicDef: 'the lowest M.DEF',
    targetHighestMagicAtkExceptSelf: 'the highest M.ATK (except self)',
    targetHighestPhysAtkExceptSelf: 'the highest P.ATK physical attacker (except self)',
    targetMarkedId: 'marked [ID: %1$d]',
    targetWithMarkId: 'with mark [ID: %1$d]',
    targetElemFire: 'Fire',
    targetElemWater: 'Water',
    targetElemWind: 'Wind',
    targetElemLight: 'Light',
    targetElemDark: 'Dark',
    targetElemFireExceptSelf: 'Fire (except self)',
    targetElemWaterExceptSelf: 'Water (except self)',
    targetElemWindExceptSelf: 'Wind (except self)',
    targetElemLightExceptSelf: 'Light (except self)',
    targetElemDarkExceptSelf: 'Dark (except self)',
    actDisableUb: 'Disables Union Burst for %1$s.',
    actChangeSearchArea: 'Changes search area range to [%1$s] for [%2$s]s.',
    actUntargetable: 'Makes %1$s untargetable by enemies.',
    actAilmentGroupCharmConfuse: 'Confusion & Charm',
    actAilmentGroupId: 'abnormal state group [ID: %1$d]',
    actAbnormalImmunity: 'Nullifies %1$s on %2$s for [%3$s]s.',
    actMaxTimesSuffix: ' (max [%1$d] times)',
    actTriggerOnBuff: 'Whenever %1$s receives a buff, triggers [Action %2$d].',
    actTriggerOnCrit: 'Whenever %1$s deals critical damage, triggers [Action %2$d].',
    actTriggerOnOther: 'When trigger condition [%1$d] occurs on %2$s, triggers [Action %3$d].',
    actSealCounterGuard1: 'Grants [%1$d] stack(s) of mark [ID: %2$d] to %3$s for [%4$s]s; reduces damage taken by [%5$s%%], and consumes 1 stack when hit to trigger [Action %6$d].',
    actSealCounterGuard2: 'Grants [%1$d] stack(s) of mark [ID: %2$d] to %3$s for [%4$s]s; reduces damage taken by [%5$s%%], and consumes 1 stack when hit to trigger [Action %6$d] and [Action %7$d].',
    actAuraByMark: '%1$s %2$s %3$s by [%4$s]%5$s per stack of mark [ID: %6$d] for [%7$s]s.',
    actAttachment: 'Inflicts Obsession on %1$s for [%2$s]s.',
    actEndure: 'While holding mark [ID: %1$d], %2$s endures lethal damage with [%3$s] HP for [%4$s]s.',
    actDeathTrigger: 'Triggers when %1$s HP reaches 0: endures lethal damage (max [%2$d] time(s), lasts [%3$s]s).',
    actDeathTriggerZombie: 'Triggers when %1$s HP reaches 0: endures lethal damage, enters Zombie state (cannot use UB) (max [%2$d] time(s), lasts [%3$s]s).',
    actDefIgnore: 'Ignores up to [%1$s] DEF against %2$s for [%3$s]s.',
    actDefIgnoreRemove: 'Removes DEF-ignore state on %1$s.',
    actFrontGuardDmgCut: 'Reduces damage taken by %1$s by [%2$s%%] for [%3$s]s (mark [ID: %4$d]; dispelled if no ally is in front).',
    actAllyShield: 'Applies mark [ID: %1$d] to %2$s for [%3$s]s; %2$s takes attacks in place of caster.',
    actMarkUntargetable: 'While holding mark [ID: %1$d], %2$s cannot be targeted by attacks.',
    actExtendDot: 'Extends DoT ailment interval and duration by [%1$s%%] on %2$s for [%3$s]s.',
    actConvertDmgToDot: 'Applies mark [ID: %1$d] to %2$s for [%3$s]s: converts [%4$s%%] of certain damage taken into DoT over [%5$s]s.',
    actHarmony: 'Grants Harmony state to %1$s for [%2$s]s.',
    actDamageBoost: 'Increases %1$s Damage Boost by [%2$s%%] (cap [%3$s]) for [%4$s]s.',
    actUbTriggerSeal: 'Applies [%1$s] stack(s) of mark [ID: %2$d] (max [%3$s]) to %4$s for [%5$s]s; when target uses UB, consumes 1 stack to trigger [Action %6$d].',
    actPursuit: 'Grants %1$s Pursuit to %2$s ([%3$s%%] additional damage on hit) for [%4$s]s.',
    actEnemyEffect109: 'Applies boss mechanic [Type 109] to %1$s for [%2$s]s.',
    actEnemyEffect110: 'Applies boss mechanic [Type 110] (value [%2$s]) to %1$s for [%3$s]s.',
    actEnemyEffect112: 'Applies boss state [Type 112] (value [%2$s], cap [%3$s]) to %1$s.',
    actEnemyEffect117: 'Deals special boss effect [Type 117] (rate [%2$s]) to %1$s.',
    actEnemyEffect119: 'Applies boss state [Type 119] (cap [%2$s]) to %1$s.',
    actEnemyTrigger127: 'Triggers [Action %1$d] at threshold [%2$s] (condition [%3$s]).',
    actEnemyUbDamageUp: 'Increases %1$s UB / skill damage by [%2$s%%] for [%3$s]s.',
    actExEquipBattleStart: 'Battle start passive trigger (EX Equipment).',
    actExEquipTimeTrigger: 'Triggers EX Equipment effect when remaining battle time is below [%1$s]s.',
    searchUnitNameOnly: 'Unit name only',
    searchExcludeAltName: 'Excluding alt name',
    appIconLabel: 'App Icon',
    appIconChangeBtn: 'Change',
    appIconResetBtn: 'Reset',
    appIconPickerTitle: 'Choose App Icon',
    appIconNeedDbHint: 'Download the database first to choose a character icon.',
    appIconDefaultName: 'Kurumi (Stage)',
    rfBadgeActive: 'RF Lv.{lv}+',
    rfBadgeHint: 'RF @ Lv.{lv}',
    elementalWeaknessLabel: 'Elemental Weakness',
    roleAll: 'All Roles',
    roleAttacker: 'Attacker',
    roleBreaker: 'Breaker',
    roleBuffer: 'Buffer',
    roleDebuffer: 'Debuffer',
    roleBooster: 'Booster',
    roleHealer: 'Healer',
    roleTank: 'Tank',
    roleJammer: 'Jammer',
    availabilityAll: 'All',
    limitedBadge: 'Limited',
    permanentBadge: 'Permanent',
    navDeepQuest: 'Deep Quest',
    navAbyssRaid: 'Abyss Raid',
    navLabyrinth: 'Dawn Labyrinth',
    battleEffectsLabel: 'Battle Effects',
    knightRankLabel: 'Rec. Knight Rank',
    limitTimeLabel: 'Time',
    scoreRateLabel: 'Score',
    vanguardLabel: 'Vanguard',
    labyrinthBoss: 'Boss',
    labyrinthHell: 'Hell',
    labyrinthExtreme: 'Extreme',
    labyrinthNormal: 'Normal',
    waveRepeatsLabel: '{n}× stages',
    unDebuffableDefLabel: 'Un-debuffable P.DEF',
    unDebuffableMagicDefLabel: 'Un-debuffable M.DEF',
    unDebuffableDefShort: 'Locked',
    minDmgCutLabel: 'Min Cut',
  },
  ja: {
    dbSetupTitle: 'ゲームデータベースを読み込む',
    dbOneClickBtn: 'データベースをダウンロード',
    dbDownloadBtn: 'データベースをダウンロード',
    dbRedownloadBtn: '再ダウンロード',
    dbCheckUpdateBtn: '更新確認',
    dbCheckingUpdate: 'バージョン確認中...',
    dbUpToDate: '最新のデータベースです',
    dbUpdateAvailable: '新しいバージョンがあります',
    dbDropZoneTitle: '.db または .db.br ファイルをドロップ',
    dbDropZoneHint: 'Brotli圧縮 (.db.br) と未圧縮SQLite (.db) の両方に対応しています。',
    dbSelectFileBtn: 'ローカルファイルを選択',
    dbCorsNoticeTitle: '直接取得のCORS制限について',
    dbCorsNoticeBody:
      'このサーバーはCORSヘッダーを返さないため、下のリンクから手動ダウンロードしてドロップするか、CORSプロキシURLを設定してください。',
    dbManualLinksLabel: '手動ダウンロードリンク:',
    dbProxyLabel: 'CORS プロキシ URL (任意)',
    dbProxyPlaceholder: 'https://your-worker.workers.dev/?url=',
    dbProxyHint:
      'worker-proxy/cloudflare-worker.js をデプロイすると JP / CN もワンクリックで取得できます。',
    dbImageCdnLabel: '画像 CDN ベース URL',
    dbImageCdnHint: 'キャラ・スキル・装備アイコンのベースURL。',
    dbPhaseDownloading: 'ダウンロード中...',
    dbPhaseDecompressing: 'Brotli 解凍中...',
    dbPhaseOpening: 'SQLite 展開・保存中...',
    dbCachedBadge: '準備完了',
    dbNotLoaded: 'DB未読込',
    dbClearCache: 'キャッシュ削除',
    dbCacheCleared: 'キャッシュを削除しました。',
    dbStatsVersion: 'TruthVersion',
    dbStatsSize: 'DBサイズ',
    dbStatsTables: 'テーブル数',
    dbStatsUnits: 'ユニット数',
    dbStatsSource: 'ソース',
    dbStatsUpdated: '更新日時',
    dbLoadedFromCache: 'IndexedDBキャッシュから読み込みました。',
    dbLoadedSuccessfully: 'データベースを読み込み、保存しました。',
    navGroupCharacters: 'キャラクター',
    navGroupEquipment: '装備・比較',
    navGroupPve: 'PvE・イベント',
    navGroupSystem: 'システム',
    navMore: 'メニュー',
    themeLabel: 'テーマ',
    themeSystem: 'システム',
    themeLight: 'ライト',
    themeDark: 'ダーク',
    serverJpNinon: 'JP (Ninon)',
    serverJpNinonHint: 'CORS対応・ワンクリック可',
    serverJp: 'JP (Estertion / Wthee)',
    serverCn: 'CN (Estertion / Wthee)',
    proxyRequiredHint: 'プロキシまたは手動ファイルが必要',
    clearLogs: 'ログ消去',
    copyLogs: 'コピー',
    logsCopied: 'ログをコピーしました',
    noLogs: 'ログはまだありません。',
    searchPlaceholder: '検索...',
    dbDiagnosticsTitle: 'データベース診断情報',
    sampleTablesLabel: '読み込み済みテーブル',
    dbManagerTitle: 'データベース管理',
    openSettings: '設定を開く',
    recommended: 'おすすめ',
    unknownError: '予期しないエラーが発生しました。',
    close: '閉じる',
    dbOtherServersLink: '他サーバー・ローカルDBは設定から変更できます',
    dbSwitchToNinon: 'JP (Ninon) に切替',
    dbOrDivider: 'または端末のファイルから読込',
    updateModalTitle: 'データベースの更新があります',
    updateModalMessage: '新しいバージョンのゲームデータベースが利用可能です。今すぐ更新しますか？現在のまま閲覧を続けることもできます。',
    updateNowBtn: '今すぐ更新',
    updateLaterBtn: 'あとで',
    allFilter: 'すべて',
    positionFront: '前衛',
    positionMid: '中衛',
    positionBack: '後衛',
    attackPhys: '物理',
    attackMag: '魔法',
    onlySixStar: '★6のみ',
    includeExSkill: 'EXスキル込み',
    targetEnemyLevel: '敵レベル',
    equipAllMax: '全て最大',
    equipAllEmpty: '全て外す',
    noResults: '該当するキャラが見つかりません。',
    backToList: '戻る',
    loadingData: 'キャラデータを読み込み中...',
    profileBtn: 'プロフィール',
    analyzeBtn: '詳細計算',
    minionBtn: '召喚物',
    castTimeLabel: '詠唱',
    skillLevelLabel: 'スキルLv',
    critRateLabel: 'クリ率',
    hpAbsorbLabel: 'HP吸収率',
    physDmgCutLabel: '物理軽減',
    magDmgCutLabel: '魔法軽減',
    ehpPhysLabel: '実効物理HP',
    ehpMagLabel: '実効魔法HP',
    tpUpRateLabel: 'TP上昇率',
    tpRetainLabel: 'TP消費軽減',
    hpRecoveryLabel: '回復量上昇',
    sortReleaseDate: '実装順 / ID',
    sortPosition: '隊列',
    sortName: '名前',
    talentAll: '全属性',
    talentFire: '火',
    talentWater: '水',
    talentWind: '風',
    talentLight: '光',
    talentDark: '闇',
    rankEquipTitle: 'ランク別装備',
    uniqueEquip1Title: '専用装備1',
    uniqueEquip2Title: '専用装備2',
    loveLevelLabel: '絆Lv',
    updatingDbToast: 'データベースを更新中...',
    attackPatternTitle: '行動パターン',
    attackPatternInitial: '初動',
    attackPatternLoop: 'ループ',
    craftTreeTitle: '作成レシピツリー',
    leafMaterialsTitle: '必要素材合計',
    usedByCharasTitle: '使用キャラクター',
    findDropQuestsBtn: 'ドロップクエスト検索',
    restoreLastSelection: '前回を復元',
    clearSelection: 'クリア',
    selectedCount: '選択中',
    groupAndTitle: 'すべて一致 (AND)',
    groupAndOrTitle: '一部一致 (AND-OR)',
    groupOrTitle: '単体一致 (OR)',
    questNormal: 'NORMAL',
    questHard: 'HARD',
    questVeryHard: 'VERY HARD',
    totalOddsLabel: '合計ドロップ率',
    rankFromLabel: '比較元Rank',
    rankToLabel: '比較先Rank',
    swapRanks: '入替',
    enhanceLevelLabel: '強化Lv',
    rarityAll: '全レア度',
    selectEquipmentHint: '装備を選択すると、ステータス・レシピツリー・使用キャラを表示します。',
    loadingQuests: 'クエストドロップデータを読み込み中...',
    noDropsFound: '選択した装備がドロップするクエストが見つかりません。',
    noSelectedItems: '装備または欠片を1つ以上選択してください。',
    searchQuestsBtn: 'クエスト検索',
    staminaLabel: 'スタミナ',
    requireLevelLabel: '装備Lv',
    salePriceLabel: '売却額',
    craftableBadge: '作成可',
    dropTabHint: '複数の装備・欠片を選択して、最適な周回クエストを検索できます。',
    multiTargetBadge: 'マルチターゲット',
    partsCount: '部位',
    targetPartsTitle: 'ターゲット部位別ステータス',
    partLabel: '部位',
    partBreakHp: 'ブレイクHP',
    parentRawZeroHint: 'enemy_m_parts の各部位実数値を表示 (親データは 0)。',
    totalBossHp: '総HP',
    virtualHpLabel: '仮想HP',
    scoreMultiplier: 'スコア',
    lapRange: '周回',
    phaseLabel: '段階',
    bossOrderLabel: 'ボス',
    showAllPeriods: '全シーズン表示',
    limitPeriodsBtn: '最新13回',
    resistancesTitle: '状態異常耐性',
    resistImmune: '無効',
    resistShowAll: 'すべて表示',
    resistNonZeroOnly: '耐性ありのみ',
    enemyMinionsTitle: '召喚ユニット',
    ubCoolTimeLabel: 'UB CD',
    waveEnemiesTitle: '出現モンスター',
    calendarOngoing: '開催中',
    calendarUpcoming: '開催予定',
    calendarLongRunning: '常設・長期開催',
    calendarToday: '今日',
    calendarNoEvents: 'この日に予定されているイベントはありません。',
    calendarEndsIn: '終了まで',
    calendarStartsIn: '開始まで',
    calendarAllTypes: 'すべて',
    calendarSecretDungeon: 'SPダンジョン',
    loadingPve: 'PvEデータを読み込み中...',
    noPveData: 'このデータベースにはデータがありません。',
    spEventSre: 'SREレイド',
    spEventLegion: 'レギオンウォー',
    spEventKaiser: 'カイザー',
    floorLabel: '階層',
    difficultyLabel: '難易度',
    modeLabel: 'MODE',
    openEnemyDetails: '詳細を見る',
    exprValues: '数値',
    exprFormulas: '計算式',
    exprOriginal: '原文',
    campHalfStamina: 'スタミナ半減',
    campAttemptsPlus: '挑戦回数 +%s',
    campBonusPlus: 'ボーナス +%s',
    campRewardX: '報酬 ×%s',
    campSecretDungeon: 'SPダンジョン ',
    campDeepQuest: '深域クエスト ',
    campAbyssRaid: '深淵討伐戦 ',
    campLabyrinth: '黎明界ラビリンス ',
    campStoryEvent: 'ストーリーイベント ',
    campRevivalEvent: '復刻イベント ',
    campSideStory: 'サイドストーリー ',
    campSpecialMode: '特殊クエスト ',
    campQuestMode: 'クエスト ',
    damageCutPhysFlat: '%2$sが受ける物理ダメージを [%1$s] 減少させる、効果時間 [%3$s] 秒。',
    damageCutMagFlat: '%2$sが受ける魔法ダメージを [%1$s] 減少させる、効果時間 [%3$s] 秒。',
    damageCutAllFlat: '%2$sが受ける全てのダメージを [%1$s] 減少させる、効果時間 [%3$s] 秒。',
    patternLabel: 'パターン',
    envMagicDust: '妨魔塵',
    envAbsoluteIce: '絶氷',
    envCursedFlame: '忌火',
    modAddRemainTp: '[アクション%3$d] の係数%2$dを [%1$s × 残りTP] アップさせる。',
    modAddDebuffTypes: '[アクション%3$d] の係数%2$dを [%1$s × %4$sの弱体効果種類数] アップさせる。',
    modMulDamagedCount: '[アクション%3$d] の係数%2$dに [%1$s × ダメージを与えた敵の数] を乗算する。',
    modMulOmemeCount: '[アクション%3$d] の係数%2$dに [%1$s × オメメちゃんの数] を乗算する。',
    ifTimeBelowTrue: 'バトルの残り時間が [%2$d] 秒未満の場合、[アクション%1$d] を使う。',
    ifTimeBelowFalse: 'バトルの残り時間が [%2$d] 秒以上の場合、[アクション%1$d] を使う。',
    ifHigherAtkAllyTrue: '自分より物理攻撃力が高い味方がいる場合、[アクション%1$d] を使う。',
    ifHigherAtkAllyFalse: '自分より物理攻撃力が高い味方がいない場合、[アクション%1$d] を使う。',
    ifBarrierCountTrue: '%2$sに展開中のバリアが [%3$d] 個以上の場合、[アクション%1$d] を使う。',
    ifBarrierCountFalse: '%2$sに展開中のバリアが [%3$d] 個未満の場合、[アクション%1$d] を使う。',
    ifPhysBarrierTrue: '%2$sが物理無効・吸収バリア展開中の場合、[アクション%1$d] を使う。',
    ifPhysBarrierFalse: '%2$sが物理無効・吸収バリア展開中でない場合、[アクション%1$d] を使う。',
    ifMagBarrierTrue: '%2$sが魔法無効・吸収バリア展開中の場合、[アクション%1$d] を使う。',
    ifMagBarrierFalse: '%2$sが魔法無効・吸収バリア展開中でない場合、[アクション%1$d] を使う。',
    ifDebuffCountTrue: '%2$sの弱体効果が [%3$d] 種類以上の場合、[アクション%1$d] を使う。',
    ifDebuffCountFalse: '%2$sの弱体効果が [%3$d] 種類未満の場合、[アクション%1$d] を使う。',
    ifHpFullTrue: '%2$sのHPが最大の場合、[アクション%1$d] を使う。',
    ifHpFullFalse: '%2$sのHPが最大でない場合、[アクション%1$d] を使う。',
    ifHpAtLeastTrue: '%2$sのHPが [%3$d%%] 以上の場合、[アクション%1$d] を使う。',
    ifHpAtLeastFalse: '%2$sのHPが [%3$d%%] 未満の場合、[アクション%1$d] を使う。',
    ifTargetIsPhysTrue: '%2$sが物理攻撃を行うキャラの場合、[アクション%1$d] を使う。',
    ifTargetIsPhysFalse: '%2$sが物理攻撃を行うキャラでない場合、[アクション%1$d] を使う。',
    ifFieldNotActive: '特定のフィールドが展開中でない場合、[アクション%1$d] を使う。',
    auraPhysDmgDealt: '与える物理ダメージ',
    auraMagDmgDealt: '与える魔法ダメージ',
    auraBuffEnhance: 'バフ強化',
    auraDebuffEnhance: 'デバフ強化',
    ifAuraRaised: '%1$sアップ状態中',
    ifAuraLowered: '%1$sダウン状態中',
    ifAuraUnknownRaised: 'ステータス#%1$dアップ状態中',
    ifAuraUnknownLowered: 'ステータス#%1$dダウン状態中',
    ifSlowed: 'スロウ状態',
    ailmentCrystallize: '結晶化',
    ifAilmentState: '%1$s状態',
    ifElementTrue: '%2$sが%3$s属性の場合、[アクション%1$d] を使う。',
    ifElementFalse: '%2$sが%3$s属性でない場合、[アクション%1$d] を使う。',
    ifTargetIsPhysCountTrue: '%2$sのうち物理攻撃を行うキャラが [%3$d] 体以上の場合、[アクション%1$d] を使う。',
    ifTargetIsPhysCountFalse: '%2$sのうち物理攻撃を行うキャラが [%3$d] 体未満の場合、[アクション%1$d] を使う。',
    ifTargetIsMagCountTrue: '%2$sのうち魔法攻撃を行うキャラが [%3$d] 体以上の場合、[アクション%1$d] を使う。',
    ifTargetIsMagCountFalse: '%2$sのうち魔法攻撃を行うキャラが [%3$d] 体未満の場合、[アクション%1$d] を使う。',
    passiveSealUb: 'UB発動',
    passiveSealTarget: '対象',
    dispelStatBuff: '%1$sアップ効果',
    dispelStatDebuff: '%1$sダウン効果',
    dispelSpecified: '指定ステータス効果',
    ailmentStrongStun: '強力スタン',
    dotBlackFlame: '黒炎',
    dotBoundaryThunder: '界雷',
    dotAbsoluteAcedia: '絶怠霊度',
    dotSacredLight: '聖浄の光',
    dotFrostbite: '凍傷',
    dotFrostErosion: '凍蝕',
    noDamageEvadeBoth: '%1$sを [%2$s] 秒間、物理・魔法回避状態にする。',
    triggerOnTargetAction: 'トリガー: 対象の行動時 %1$d%% の確率で発動。',
    triggerOnEnemyEvent: 'トリガー: 敵の撃破または行動時 %1$d%% の確率で発動。',
    loopTriggerOnControl: '条件: [%3$s] 秒間に行動不能・吹き飛ばし・引き寄せを受けた場合、[%1$s%%] の確率で [アクション%2$d] を使う。',
    targetLowestDef: '最も物理防御力が低い',
    targetLowestMagicDef: '最も魔法防御力が低い',
    targetHighestMagicAtkExceptSelf: '自分以外の最も魔法攻撃力が高い',
    targetHighestPhysAtkExceptSelf: '自分以外の物理攻撃を行う最も物理攻撃力が高い',
    targetMarkedId: 'マーク [ID: %1$d] 付与中の',
    targetWithMarkId: 'マーク [ID: %1$d] 状態の',
    targetElemFire: '火属性',
    targetElemWater: '水属性',
    targetElemWind: '風属性',
    targetElemLight: '光属性',
    targetElemDark: '闇属性',
    targetElemFireExceptSelf: '自分以外の火属性',
    targetElemWaterExceptSelf: '自分以外の水属性',
    targetElemWindExceptSelf: '自分以外の風属性',
    targetElemLightExceptSelf: '自分以外の光属性',
    targetElemDarkExceptSelf: '自分以外の闇属性',
    actDisableUb: '%1$sはユニオンバーストを発動しない。',
    actChangeSearchArea: '索敵範囲を [%1$s] に変更する（[%2$s]秒）。',
    actUntargetable: '%1$sは敵の攻撃対象にならない。',
    actAilmentGroupCharmConfuse: '混乱と誘惑',
    actAilmentGroupId: '状態異常グループ [ID: %1$d]',
    actAbnormalImmunity: '%2$sの受ける%1$sを [%3$s] 秒間無効化する。',
    actMaxTimesSuffix: '（最大 [%1$d] 回）',
    actTriggerOnBuff: '%1$sがステータスアップ効果を受けるたびに、[アクション%2$d] を発動する。',
    actTriggerOnCrit: '%1$sがクリティカルでダメージを与えるたびに、[アクション%2$d] を発動する。',
    actTriggerOnOther: '%2$sにトリガー条件 [%1$d] が発生した時、[アクション%3$d] を発動する。',
    actSealCounterGuard1: '%3$sにマーク [ID: %2$d] を [%1$d] 個付与（[%4$s]秒）。付与中は被ダメージを [%5$s%%] 軽減し、被弾時に1個消費して [アクション%6$d] を発動する。',
    actSealCounterGuard2: '%3$sにマーク [ID: %2$d] を [%1$d] 個付与（[%4$s]秒）。付与中は被ダメージを [%5$s%%] 軽減し、被弾時に1個消費して [アクション%6$d]・[アクション%7$d] を発動する。',
    actAuraByMark: 'マーク [ID: %6$d] の数に応じて %2$sの%3$sを [%4$s]%5$s %1$sさせる（[%7$s]秒）。',
    actAttachment: '%1$sを [%2$s] 秒間執着状態にする。',
    actEndure: 'マーク [ID: %1$d] 付与中、%2$sは致死ダメージをHP [%3$s] で耐える（[%4$s]秒）。',
    actDeathTrigger: '%1$sのHPが0になった時に発動: 倒れずに耐える（最大 [%2$d] 回・[%3$s]秒）。',
    actDeathTriggerZombie: '%1$sのHPが0になった時に発動: 倒れずにゾンビ状態（UB不可）になる（最大 [%2$d] 回・[%3$s]秒）。',
    actDefIgnore: '%2$sの防御力を最大 [%1$s] 無視する（[%3$s]秒）。',
    actDefIgnoreRemove: '%1$sの防御力無視状態を解除する。',
    actFrontGuardDmgCut: '%1$sが受けるダメージを [%2$s%%] 軽減する（[%3$s]秒・マーク [ID: %4$d]、自分より前に味方がいないと解除）。',
    actAllyShield: '%2$sにマーク [ID: %1$d] を付与（[%3$s]秒）。%2$sは発動者への攻撃を代わりに受ける。',
    actMarkUntargetable: 'マーク [ID: %1$d] 付与中、%2$sは攻撃対象にならない。',
    actExtendDot: '%2$sの継続ダメージの発生間隔と効果時間を [%1$s%%] 延長する（[%3$s]秒）。',
    actConvertDmgToDot: '%2$sにマーク [ID: %1$d] を付与（[%3$s]秒）: 受ける特定ダメージの [%4$s%%] を [%5$s] 秒の継続ダメージに変換する。',
    actHarmony: '%1$sに調和状態を付与する（[%2$s]秒）。',
    actDamageBoost: '%1$sのダメージブーストを [%2$s%%] アップ（上限 [%3$s]・[%4$s]秒）。',
    actUbTriggerSeal: '%4$sにマーク [ID: %2$d] を [%1$s] 個付与（上限 [%3$s]・[%5$s]秒）。UB発動時に1個消費し [アクション%6$d] を発動する。',
    actPursuit: '%2$sに%1$s追撃状態を付与する（ヒット時 [%3$s%%] の追加ダメージ・[%4$s]秒）。',
    actEnemyEffect109: '%1$sにボス特殊効果 [Type 109] を付与（[%2$s]秒）。',
    actEnemyEffect110: '%1$sにボス特殊効果 [Type 110]（値 [%2$s]）を付与（[%3$s]秒）。',
    actEnemyEffect112: '%1$sにボス状態 [Type 112]（値 [%2$s]・上限 [%3$s]）を付与。',
    actEnemyEffect117: '%1$sにボス特殊効果 [Type 117]（倍率 [%2$s]）を発動。',
    actEnemyEffect119: '%1$sにボス状態 [Type 119]（上限 [%2$s]）を付与。',
    actEnemyTrigger127: '条件 [%3$s] が閾値 [%2$s] の時、[アクション%1$d] を発動する。',
    actEnemyUbDamageUp: '%1$sのUB/スキルダメージを [%2$s%%] アップ（[%3$s]秒）。',
    actExEquipBattleStart: 'バトル開始時パッシブ発動（EX装備）。',
    actExEquipTimeTrigger: 'バトル残り時間が [%1$s] 秒未満の時、EX装備効果を発動する。',
    searchUnitNameOnly: 'ユニット名のみ',
    searchExcludeAltName: '別衣装名を除く',
    appIconLabel: 'アプリアイコン',
    appIconChangeBtn: '変更',
    appIconResetBtn: 'リセット',
    appIconPickerTitle: 'アプリアイコンを選択',
    appIconNeedDbHint: 'キャラアイコンを選択するには先にデータベースを読み込んでください。',
    appIconDefaultName: 'クルミ（ステージ）',
    rfBadgeActive: 'RF Lv.{lv}+',
    rfBadgeHint: 'RF @ Lv.{lv}',
    elementalWeaknessLabel: '属性弱点倍率',
    roleAll: '全ロール',
    roleAttacker: 'アタッカー',
    roleBreaker: 'ブレイカー',
    roleBuffer: 'バッファー',
    roleDebuffer: 'デバッファー',
    roleBooster: 'ブースター',
    roleHealer: 'ヒーラー',
    roleTank: 'タンク',
    roleJammer: 'ジャマー',
    availabilityAll: 'すべて',
    limitedBadge: '限定',
    permanentBadge: '恒常',
    navDeepQuest: '深域クエスト',
    navAbyssRaid: '深淵討伐戦',
    navLabyrinth: '黎明界ラビリンス',
    battleEffectsLabel: 'バトル効果',
    knightRankLabel: '推奨騎士ランク',
    limitTimeLabel: '制限時間',
    scoreRateLabel: 'スコア倍率',
    vanguardLabel: '前哨クエスト',
    labyrinthBoss: 'ボス',
    labyrinthHell: 'HELL',
    labyrinthExtreme: 'EXTREME',
    labyrinthNormal: 'NORMAL',
    waveRepeatsLabel: '{n}ステージ',
    unDebuffableDefLabel: '物防下限（ダウン不可）',
    unDebuffableMagicDefLabel: '魔防下限（ダウン不可）',
    unDebuffableDefShort: '下限',
    minDmgCutLabel: '最低軽減',
  },
  zh: {
    dbSetupTitle: '加载游戏数据库',
    dbOneClickBtn: '下载数据库',
    dbDownloadBtn: '下载数据库',
    dbRedownloadBtn: '重新下载数据库',
    dbCheckUpdateBtn: '检查更新',
    dbCheckingUpdate: '正在检查版本...',
    dbUpToDate: '当前已是最新数据库',
    dbUpdateAvailable: '发现新版本数据库',
    dbDropZoneTitle: '将 .db 或 .db.br 文件拖拽到此处',
    dbDropZoneHint: '同时支持 Brotli 压缩 (.db.br) 与原始 SQLite (.db) 文件。',
    dbSelectFileBtn: '选择本地文件',
    dbCorsNoticeTitle: '直接下载受 CORS 限制',
    dbCorsNoticeBody:
      '该服务器未开启浏览器 CORS 响应头。请使用下方链接手动下载后拖入此处，或填写 CORS 代理地址。',
    dbManualLinksLabel: '手动下载链接:',
    dbProxyLabel: 'CORS 代理 URL（可选）',
    dbProxyPlaceholder: 'https://your-worker.workers.dev/?url=',
    dbProxyHint:
      '部署 worker-proxy/cloudflare-worker.js 后即可一键下载 JP / CN 数据库。',
    dbImageCdnLabel: '图片 CDN 基础 URL',
    dbImageCdnHint: '角色、技能、装备图标和立绘的基础地址。',
    dbPhaseDownloading: '正在下载数据库...',
    dbPhaseDecompressing: '正在解压 Brotli...',
    dbPhaseOpening: '正在打开 SQLite 并缓存...',
    dbCachedBadge: '已就绪',
    dbNotLoaded: '未加载数据库',
    dbClearCache: '清除缓存',
    dbCacheCleared: '已清除数据库缓存。',
    dbStatsVersion: 'TruthVersion',
    dbStatsSize: '数据库大小',
    dbStatsTables: '数据表数',
    dbStatsUnits: '角色总数',
    dbStatsSource: '来源',
    dbStatsUpdated: '更新时间',
    dbLoadedFromCache: '已从 IndexedDB 缓存加载。',
    dbLoadedSuccessfully: '数据库已成功加载并缓存。',
    navGroupCharacters: '角色',
    navGroupEquipment: '装备与对比',
    navGroupPve: 'PvE 与活动',
    navGroupSystem: '系统',
    navMore: '菜单',
    themeLabel: '主题',
    themeSystem: '跟随系统',
    themeLight: '浅色',
    themeDark: '深色',
    serverJpNinon: '日服 (Ninon)',
    serverJpNinonHint: '支持直接一键下载',
    serverJp: '日服 (Estertion / Wthee)',
    serverCn: '国服 (Estertion / Wthee)',
    proxyRequiredHint: '需代理或本地文件',
    clearLogs: '清空日志',
    copyLogs: '复制全部',
    logsCopied: '日志已复制到剪贴板',
    noLogs: '暂无日志记录。',
    searchPlaceholder: '搜索...',
    dbDiagnosticsTitle: '数据库诊断信息',
    sampleTablesLabel: '已加载的数据表',
    dbManagerTitle: '数据库管理',
    openSettings: '打开设置',
    recommended: '推荐',
    unknownError: '发生未知错误。',
    close: '关闭',
    dbOtherServersLink: '其他区服与本地文件导入请在设置中操作',
    dbSwitchToNinon: '切换为 JP (Ninon)',
    dbOrDivider: '或从本地文件加载',
    updateModalTitle: '发现新版本数据库',
    updateModalMessage: '检测到游戏数据库有更新。是否立即更新？您也可以关闭此窗口继续浏览当前版本。',
    updateNowBtn: '立即更新',
    updateLaterBtn: '稍后',
    allFilter: '全部',
    positionFront: '前卫',
    positionMid: '中卫',
    positionBack: '后卫',
    attackPhys: '物理',
    attackMag: '魔法',
    onlySixStar: '仅6★',
    includeExSkill: '含EX技能',
    targetEnemyLevel: '敌方等级',
    equipAllMax: '全部满级',
    equipAllEmpty: '全部卸下',
    noResults: '未找到匹配的角色。',
    backToList: '返回',
    loadingData: '正在加载角色数据...',
    profileBtn: '资料',
    analyzeBtn: '属性计算',
    minionBtn: '召唤物',
    castTimeLabel: '施法',
    skillLevelLabel: '技能Lv',
    critRateLabel: '暴击率',
    hpAbsorbLabel: '吸血率',
    physDmgCutLabel: '物理减伤',
    magDmgCutLabel: '魔法减伤',
    ehpPhysLabel: '等效物防HP',
    ehpMagLabel: '等效魔防HP',
    tpUpRateLabel: 'TP上升',
    tpRetainLabel: 'TP减轻',
    hpRecoveryLabel: '回复上升',
    sortReleaseDate: '实装 / ID',
    sortPosition: '站位',
    sortName: '名称',
    talentAll: '全属性',
    talentFire: '火',
    talentWater: '水',
    talentWind: '风',
    talentLight: '光',
    talentDark: '暗',
    rankEquipTitle: 'Rank 装备',
    uniqueEquip1Title: '专用装备1',
    uniqueEquip2Title: '专用装备2',
    loveLevelLabel: '好感Lv',
    updatingDbToast: '正在更新数据库...',
    attackPatternTitle: '攻击顺序',
    attackPatternInitial: '起手',
    attackPatternLoop: '循环',
    craftTreeTitle: '合成配方树',
    leafMaterialsTitle: '所需基础素材汇总',
    usedByCharasTitle: '使用角色',
    findDropQuestsBtn: '查找掉落关卡',
    restoreLastSelection: '恢复上次选择',
    clearSelection: '清空',
    selectedCount: '已选择',
    groupAndTitle: '全部匹配 (AND)',
    groupAndOrTitle: '部分匹配 (AND-OR)',
    groupOrTitle: '单项匹配 (OR)',
    questNormal: '普通',
    questHard: '困难',
    questVeryHard: '高难',
    totalOddsLabel: '总掉率',
    rankFromLabel: '起始 Rank',
    rankToLabel: '目标 Rank',
    swapRanks: '交换',
    enhanceLevelLabel: '强化Lv',
    rarityAll: '全部稀有度',
    selectEquipmentHint: '点击左侧装备以查看属性、合成树与使用角色。',
    loadingQuests: '正在加载关卡掉落数据...',
    noDropsFound: '未找到掉落所选装备的关卡。',
    noSelectedItems: '请至少选择一个装备或碎片。',
    searchQuestsBtn: '搜索关卡',
    staminaLabel: '体力',
    requireLevelLabel: '需要Lv',
    salePriceLabel: '售价',
    craftableBadge: '可合成',
    dropTabHint: '点击多选装备或碎片，查找最高效率的掉落关卡。',
    multiTargetBadge: '多目标',
    partsCount: '部位',
    targetPartsTitle: '各部位详细属性',
    partLabel: '部位',
    partBreakHp: '破防HP',
    parentRawZeroHint: '显示 enemy_m_parts 各部位真实属性（父记录为 0）。',
    totalBossHp: '总HP',
    virtualHpLabel: '虚拟HP',
    scoreMultiplier: '倍率',
    lapRange: '周目',
    phaseLabel: '阶段',
    bossOrderLabel: 'Boss',
    showAllPeriods: '显示全部',
    limitPeriodsBtn: '最近13期',
    resistancesTitle: '异常状态抗性',
    resistImmune: '免疫',
    resistShowAll: '显示全部',
    resistNonZeroOnly: '仅非零项',
    enemyMinionsTitle: '召唤物',
    ubCoolTimeLabel: 'UB CD',
    waveEnemiesTitle: '波次敌人',
    calendarOngoing: '进行中',
    calendarUpcoming: '即将开始',
    calendarLongRunning: '常驻 / 长期',
    calendarToday: '今天',
    calendarNoEvents: '当天没有日程活动。',
    calendarEndsIn: '剩余',
    calendarStartsIn: '距离开始',
    calendarAllTypes: '全部类型',
    calendarSecretDungeon: '特别地下城',
    loadingPve: '正在加载 PvE 数据...',
    noPveData: '当前数据库中暂无数据。',
    spEventSre: 'SRE 团队战',
    spEventLegion: '军团战',
    spEventKaiser: '霸瞳皇帝',
    floorLabel: '层数',
    difficultyLabel: '难度',
    modeLabel: 'MODE',
    openEnemyDetails: '查看详情',
    exprValues: '数值',
    exprFormulas: '公式',
    exprOriginal: '原始',
    campHalfStamina: '体力减半',
    campAttemptsPlus: '挑战次数 +%s',
    campBonusPlus: '奖励 +%s',
    campRewardX: '报酬 ×%s',
    campSecretDungeon: '特别地下城 ',
    campDeepQuest: '深域关卡 ',
    campAbyssRaid: '深渊讨伐战 ',
    campLabyrinth: '黎明界迷宫 ',
    campStoryEvent: '剧情活动 ',
    campRevivalEvent: '复刻活动 ',
    campSideStory: '外传 ',
    campSpecialMode: '特殊关卡 ',
    campQuestMode: '关卡 ',
    damageCutPhysFlat: '降低%2$s受到的物理伤害 [%1$s] 点，持续时间 [%3$s] 秒。',
    damageCutMagFlat: '降低%2$s受到的魔法伤害 [%1$s] 点，持续时间 [%3$s] 秒。',
    damageCutAllFlat: '降低%2$s受到的所有伤害 [%1$s] 点，持续时间 [%3$s] 秒。',
    patternLabel: '形态',
    envMagicDust: '妨魔尘',
    envAbsoluteIce: '绝冰',
    envCursedFlame: '忌火',
    modAddRemainTp: '使 [动作%3$d] 的参数%2$d 提升 [%1$s × 剩余TP]。',
    modAddDebuffTypes: '使 [动作%3$d] 的参数%2$d 提升 [%1$s × %4$s的弱体种类数]。',
    modMulDamagedCount: '使 [动作%3$d] 的参数%2$d 乘以 [%1$s × 受到伤害的敌人数量]。',
    modMulOmemeCount: '使 [动作%3$d] 的参数%2$d 乘以 [%1$s × 眼眼酱数量]。',
    ifTimeBelowTrue: '战斗剩余时间低于 [%2$d] 秒时，使用 [动作%1$d]。',
    ifTimeBelowFalse: '战斗剩余时间不低于 [%2$d] 秒时，使用 [动作%1$d]。',
    ifHigherAtkAllyTrue: '存在物理攻击力高于自身的友方时，使用 [动作%1$d]。',
    ifHigherAtkAllyFalse: '不存在物理攻击力高于自身的友方时，使用 [动作%1$d]。',
    ifBarrierCountTrue: '%2$s身上护盾数量达到 [%3$d] 个及以上时，使用 [动作%1$d]。',
    ifBarrierCountFalse: '%2$s身上护盾数量不足 [%3$d] 个时，使用 [动作%1$d]。',
    ifPhysBarrierTrue: '%2$s持有物理无效/吸收护盾时，使用 [动作%1$d]。',
    ifPhysBarrierFalse: '%2$s未持有物理无效/吸收护盾时，使用 [动作%1$d]。',
    ifMagBarrierTrue: '%2$s持有魔法无效/吸收护盾时，使用 [动作%1$d]。',
    ifMagBarrierFalse: '%2$s未持有魔法无效/吸收护盾时，使用 [动作%1$d]。',
    ifDebuffCountTrue: '%2$s的弱体效果种类达到 [%3$d] 种及以上时，使用 [动作%1$d]。',
    ifDebuffCountFalse: '%2$s的弱体效果种类不足 [%3$d] 种时，使用 [动作%1$d]。',
    ifHpFullTrue: '%2$sHP为满值时，使用 [动作%1$d]。',
    ifHpFullFalse: '%2$sHP不为满值时，使用 [动作%1$d]。',
    ifHpAtLeastTrue: '%2$sHP不低于 [%3$d%%] 时，使用 [动作%1$d]。',
    ifHpAtLeastFalse: '%2$sHP低于 [%3$d%%] 时，使用 [动作%1$d]。',
    ifTargetIsPhysTrue: '%2$s为物理攻击角色时，使用 [动作%1$d]。',
    ifTargetIsPhysFalse: '%2$s不为物理攻击角色时，使用 [动作%1$d]。',
    ifFieldNotActive: '特定领域未展开时，使用 [动作%1$d]。',
    auraPhysDmgDealt: '造成的物理伤害',
    auraMagDmgDealt: '造成的魔法伤害',
    auraBuffEnhance: '增益强化',
    auraDebuffEnhance: '减益强化',
    ifAuraRaised: '%1$s提升状态中',
    ifAuraLowered: '%1$s降低状态中',
    ifAuraUnknownRaised: '属性#%1$d提升状态中',
    ifAuraUnknownLowered: '属性#%1$d降低状态中',
    ifSlowed: '减速状态',
    ailmentCrystallize: '结晶化',
    ifAilmentState: '%1$s状态',
    ifElementTrue: '%2$s为%3$s属性时，使用 [动作%1$d]。',
    ifElementFalse: '%2$s不为%3$s属性时，使用 [动作%1$d]。',
    ifTargetIsPhysCountTrue: '%2$s中物理攻击角色达到 [%3$d] 名及以上时，使用 [动作%1$d]。',
    ifTargetIsPhysCountFalse: '%2$s中物理攻击角色不足 [%3$d] 名时，使用 [动作%1$d]。',
    ifTargetIsMagCountTrue: '%2$s中魔法攻击角色达到 [%3$d] 名及以上时，使用 [动作%1$d]。',
    ifTargetIsMagCountFalse: '%2$s中魔法攻击角色不足 [%3$d] 名时，使用 [动作%1$d]。',
    passiveSealUb: 'UB发动',
    passiveSealTarget: '目标',
    dispelStatBuff: '%1$s提升效果',
    dispelStatDebuff: '%1$s降低效果',
    dispelSpecified: '指定状态效果',
    ailmentStrongStun: '强力眩晕',
    dotBlackFlame: '黑炎',
    dotBoundaryThunder: '界雷',
    dotAbsoluteAcedia: '绝怠灵度',
    dotSacredLight: '圣净之光',
    dotFrostbite: '冻伤',
    dotFrostErosion: '冻蚀',
    noDamageEvadeBoth: '使%1$s进入物理与魔法回避状态，持续 [%2$s] 秒。',
    triggerOnTargetAction: '触发：目标行动时有 %1$d%% 几率发动。',
    triggerOnEnemyEvent: '触发：敌人被击倒或行动时有 %1$d%% 几率发动。',
    loopTriggerOnControl: '条件：[%3$s] 秒内受到行动不能、击飞或拉扯时，有 [%1$s%%] 几率使用 [动作%2$d]。',
    targetLowestDef: '物防最低的',
    targetLowestMagicDef: '魔防最低的',
    targetHighestMagicAtkExceptSelf: '除自身外魔攻最高的',
    targetHighestPhysAtkExceptSelf: '除自身外物攻最高的物理攻击',
    targetMarkedId: '标记 [ID: %1$d] 目标',
    targetWithMarkId: '持有标记 [ID: %1$d] 的',
    targetElemFire: '火属性',
    targetElemWater: '水属性',
    targetElemWind: '风属性',
    targetElemLight: '光属性',
    targetElemDark: '暗属性',
    targetElemFireExceptSelf: '除自身外火属性',
    targetElemWaterExceptSelf: '除自身外水属性',
    targetElemWindExceptSelf: '除自身外风属性',
    targetElemLightExceptSelf: '除自身外光属性',
    targetElemDarkExceptSelf: '除自身外暗属性',
    actDisableUb: '%1$s无法发动连结爆发(UB)。',
    actChangeSearchArea: '将索敌范围变更为 [%1$s]，持续 [%2$s] 秒。',
    actUntargetable: '%1$s无法成为敌人的攻击目标。',
    actAilmentGroupCharmConfuse: '混乱与魅惑',
    actAilmentGroupId: '异常状态组 [ID: %1$d]',
    actAbnormalImmunity: '使%2$s受到的%1$s无效化，持续 [%3$s] 秒。',
    actMaxTimesSuffix: '（最多 [%1$d] 次）',
    actTriggerOnBuff: '%1$s每次受到增益效果时，触发 [动作%2$d]。',
    actTriggerOnCrit: '%1$s每次造成暴击伤害时，触发 [动作%2$d]。',
    actTriggerOnOther: '%2$s发生触发条件 [%1$d] 时，触发 [动作%3$d]。',
    actSealCounterGuard1: '赋予%3$s [%1$d] 层标记 [ID: %2$d]（[%4$s]秒）；减少受到伤害 [%5$s%%]，受击时消耗1层触发 [动作%6$d]。',
    actSealCounterGuard2: '赋予%3$s [%1$d] 层标记 [ID: %2$d]（[%4$s]秒）；减少受到伤害 [%5$s%%]，受击时消耗1层触发 [动作%6$d] 与 [动作%7$d]。',
    actAuraByMark: '根据标记 [ID: %6$d] 层数使%2$s的%3$s %1$s [%4$s]%5$s（[%7$s]秒）。',
    actAttachment: '使%1$s陷入执着状态，持续 [%2$s] 秒。',
    actEndure: '持有标记 [ID: %1$d] 期间，%2$s受到致命伤害时保留 [%3$s] HP（[%4$s]秒）。',
    actDeathTrigger: '%1$sHP归零时触发：抵御致命伤害（最多 [%2$d] 次，持续 [%3$s] 秒）。',
    actDeathTriggerZombie: '%1$sHP归零时触发：抵御致命伤害并进入僵尸状态（无法发动UB）（最多 [%2$d] 次，持续 [%3$s] 秒）。',
    actDefIgnore: '对%2$s无视最多 [%1$s] 防御力，持续 [%3$s] 秒。',
    actDefIgnoreRemove: '解除%1$s的无视防御状态。',
    actFrontGuardDmgCut: '使%1$s受到伤害减少 [%2$s%%]（[%3$s]秒，标记 [ID: %4$d]；前方无友方时解除）。',
    actAllyShield: '对%2$s赋予标记 [ID: %1$d]（[%3$s]秒）；%2$s代替施法者承受攻击。',
    actMarkUntargetable: '持有标记 [ID: %1$d] 期间，%2$s无法成为攻击目标。',
    actExtendDot: '延长%2$s持续伤害的间隔与持续时间 [%1$s%%]（[%3$s]秒）。',
    actConvertDmgToDot: '对%2$s赋予标记 [ID: %1$d]（[%3$s]秒）：将受到的特定伤害的 [%4$s%%] 转化为 [%5$s] 秒持续伤害。',
    actHarmony: '赋予%1$s调和状态，持续 [%2$s] 秒。',
    actDamageBoost: '提升%1$s伤害增幅 [%2$s%%]（上限 [%3$s]，[%4$s]秒）。',
    actUbTriggerSeal: '赋予%4$s [%1$s] 层标记 [ID: %2$d]（上限 [%3$s]，[%5$s]秒）；发动UB时消耗1层触发 [动作%6$d]。',
    actPursuit: '赋予%2$s%1$s追击状态（命中附加 [%3$s%%] 额外伤害，[%4$s]秒）。',
    actEnemyEffect109: '对%1$s施加Boss特殊效果 [Type 109]（[%2$s]秒）。',
    actEnemyEffect110: '对%1$s施加Boss特殊效果 [Type 110]（值 [%2$s]，[%3$s]秒）。',
    actEnemyEffect112: '对%1$s施加Boss状态 [Type 112]（值 [%2$s]，上限 [%3$s]）。',
    actEnemyEffect117: '对%1$s发动Boss特殊效果 [Type 117]（倍率 [%2$s]）。',
    actEnemyEffect119: '对%1$s施加Boss状态 [Type 119]（上限 [%2$s]）。',
    actEnemyTrigger127: '条件 [%3$s] 达到阈值 [%2$s] 时，触发 [动作%1$d]。',
    actEnemyUbDamageUp: '提升%1$s的UB/技能伤害 [%2$s%%]（[%3$s]秒）。',
    actExEquipBattleStart: '战斗开始时被动触发（EX装备）。',
    actExEquipTimeTrigger: '战斗剩余时间低于 [%1$s] 秒时触发EX装备效果。',
    searchUnitNameOnly: '仅角色名',
    searchExcludeAltName: '排除版本后缀',
    appIconLabel: '应用图标',
    appIconChangeBtn: '更换',
    appIconResetBtn: '重置',
    appIconPickerTitle: '选择应用图标',
    appIconNeedDbHint: '请先下载数据库以选择角色图标。',
    appIconDefaultName: '胡桃（舞台）',
    rfBadgeActive: 'RF Lv.{lv}+',
    rfBadgeHint: 'RF @ Lv.{lv}',
    elementalWeaknessLabel: '属性弱点倍率',
    roleAll: '全部职能',
    roleAttacker: '输出',
    roleBreaker: '破甲',
    roleBuffer: '增益',
    roleDebuffer: '减益',
    roleBooster: '充能',
    roleHealer: '治疗',
    roleTank: '坦克',
    roleJammer: '干扰',
    availabilityAll: '全部',
    limitedBadge: '限定',
    permanentBadge: '常驻',
    navDeepQuest: '深域任务',
    navAbyssRaid: '深渊讨伐战',
    navLabyrinth: '黎明界迷宫',
    battleEffectsLabel: '战斗效果',
    knightRankLabel: '推荐骑士等级',
    limitTimeLabel: '时限',
    scoreRateLabel: '分数倍率',
    vanguardLabel: '前哨任务',
    labyrinthBoss: '首领',
    labyrinthHell: 'HELL',
    labyrinthExtreme: 'EXTREME',
    labyrinthNormal: 'NORMAL',
    waveRepeatsLabel: '{n}关卡',
    unDebuffableDefLabel: '物防下限（不可降低）',
    unDebuffableMagicDefLabel: '魔防下限（不可降低）',
    unDebuffableDefShort: '下限',
    minDmgCutLabel: '最低减伤',
  },
  ko: {
    dbSetupTitle: '게임 데이터베이스 불러오기',
    dbOneClickBtn: '데이터베이스 다운로드',
    dbDownloadBtn: '데이터베이스 다운로드',
    dbRedownloadBtn: 'DB 다시 다운로드',
    dbCheckUpdateBtn: '업데이트 확인',
    dbCheckingUpdate: '버전 확인 중...',
    dbUpToDate: '최신 데이터베이스입니다',
    dbUpdateAvailable: '새 버전이 있습니다',
    dbDropZoneTitle: '.db 또는 .db.br 파일을 여기에 끌어 놓으세요',
    dbDropZoneHint: 'Brotli 압축(.db.br)과 원본 SQLite(.db) 파일을 모두 지원합니다.',
    dbSelectFileBtn: '로컬 파일 선택',
    dbCorsNoticeTitle: '직접 다운로드 CORS 제한 안내',
    dbCorsNoticeBody:
      '이 서버는 브라우저 CORS 헤더를 제공하지 않습니다. 아래 링크로 파일을 수동 다운로드해 끌어 놓거나 CORS 프록시 URL을 입력하세요.',
    dbManualLinksLabel: '수동 다운로드 링크:',
    dbProxyLabel: 'CORS 프록시 URL (선택)',
    dbProxyPlaceholder: 'https://your-worker.workers.dev/?url=',
    dbProxyHint:
      'worker-proxy/cloudflare-worker.js를 배포하면 JP/CN도 원클릭 다운로드할 수 있습니다.',
    dbImageCdnLabel: '이미지 CDN 기본 URL',
    dbImageCdnHint: '캐릭터/스킬/장비 아이콘과 카드 이미지의 기본 주소입니다.',
    dbPhaseDownloading: '데이터베이스 다운로드 중...',
    dbPhaseDecompressing: 'Brotli 압축 해제 중...',
    dbPhaseOpening: 'SQLite 열기 및 캐시 저장 중...',
    dbCachedBadge: '준비됨',
    dbNotLoaded: 'DB 미로드',
    dbClearCache: '캐시 삭제',
    dbCacheCleared: '캐시된 데이터베이스가 삭제되었습니다.',
    dbStatsVersion: 'TruthVersion',
    dbStatsSize: 'DB 크기',
    dbStatsTables: '테이블 수',
    dbStatsUnits: '유닛 수',
    dbStatsSource: '소스',
    dbStatsUpdated: '업데이트 시각',
    dbLoadedFromCache: 'IndexedDB 캐시에서 불러왔습니다.',
    dbLoadedSuccessfully: '데이터베이스를 성공적으로 불러와 캐시했습니다.',
    navGroupCharacters: '캐릭터',
    navGroupEquipment: '장비 및 비교',
    navGroupPve: 'PvE 및 이벤트',
    navGroupSystem: '시스템',
    navMore: '메뉴',
    themeLabel: '테마',
    themeSystem: '시스템',
    themeLight: '라이트',
    themeDark: '다크',
    serverJpNinon: 'JP (Ninon)',
    serverJpNinonHint: 'CORS 지원 · 원클릭 가능',
    serverJp: 'JP (Estertion / Wthee)',
    serverCn: 'CN (Estertion / Wthee)',
    proxyRequiredHint: '프록시 또는 로컬 파일 필요',
    clearLogs: '로그 지우기',
    copyLogs: '전체 복사',
    logsCopied: '로그가 클립보드에 복사되었습니다',
    noLogs: '로그가 아직 없습니다.',
    searchPlaceholder: '검색...',
    dbDiagnosticsTitle: '데이터베이스 진단',
    sampleTablesLabel: '불러온 테이블',
    dbManagerTitle: '데이터베이스 관리',
    openSettings: '설정 열기',
    recommended: '추천',
    unknownError: '알 수 없는 오류가 발생했습니다.',
    close: '닫기',
    dbOtherServersLink: '다른 서버 및 로컬 파일은 설정에서 변경할 수 있습니다',
    dbSwitchToNinon: 'JP (Ninon)으로 전환',
    dbOrDivider: '또는 로컬 파일 불러오기',
    updateModalTitle: '데이터베이스 업데이트 가능',
    updateModalMessage: '새로운 버전의 게임 데이터베이스가 있습니다. 지금 업데이트하시겠습니까? 닫고 현재 버전을 계속 볼 수도 있습니다.',
    updateNowBtn: '지금 업데이트',
    updateLaterBtn: '나중에',
    allFilter: '전체',
    positionFront: '전위',
    positionMid: '중위',
    positionBack: '후위',
    attackPhys: '물리',
    attackMag: '마법',
    onlySixStar: '6★만',
    includeExSkill: 'EX 스킬 포함',
    targetEnemyLevel: '적 레벨',
    equipAllMax: '모두 최대',
    equipAllEmpty: '모두 해제',
    noResults: '일치하는 캐릭터가 없습니다.',
    backToList: '뒤로',
    loadingData: '캐릭터 데이터 불러오는 중...',
    profileBtn: '프로필',
    analyzeBtn: '상세 계산',
    minionBtn: '소환물',
    castTimeLabel: '시전',
    skillLevelLabel: '스킬Lv',
    critRateLabel: '크리율',
    hpAbsorbLabel: 'HP 흡수율',
    physDmgCutLabel: '물리 피해감소',
    magDmgCutLabel: '마법 피해감소',
    ehpPhysLabel: '유효 물리 HP',
    ehpMagLabel: '유효 마법 HP',
    tpUpRateLabel: 'TP 상승률',
    tpRetainLabel: 'TP 소모감소',
    hpRecoveryLabel: '회복량 상승',
    sortReleaseDate: '실장 / ID',
    sortPosition: '위치',
    sortName: '이름',
    talentAll: '전체 속성',
    talentFire: '불',
    talentWater: '물',
    talentWind: '바람',
    talentLight: '빛',
    talentDark: '어둠',
    rankEquipTitle: '랭크 장비',
    uniqueEquip1Title: '전용장비 1',
    uniqueEquip2Title: '전용장비 2',
    loveLevelLabel: '인연Lv',
    updatingDbToast: '데이터베이스 업데이트 중...',
    attackPatternTitle: '공격 패턴',
    attackPatternInitial: '초동',
    attackPatternLoop: '루프',
    craftTreeTitle: '제작 레시피 트리',
    leafMaterialsTitle: '총 필요 재료',
    usedByCharasTitle: '사용 캐릭터',
    findDropQuestsBtn: '드롭 퀘스트 찾기',
    restoreLastSelection: '이전 선택 복원',
    clearSelection: '초기화',
    selectedCount: '선택됨',
    groupAndTitle: '전체 일치 (AND)',
    groupAndOrTitle: '부분 일치 (AND-OR)',
    groupOrTitle: '단일 일치 (OR)',
    questNormal: '노멀',
    questHard: '하드',
    questVeryHard: '베리 하드',
    totalOddsLabel: '총 확률',
    rankFromLabel: '기준 랭크',
    rankToLabel: '비교 랭크',
    swapRanks: '교환',
    enhanceLevelLabel: '강화Lv',
    rarityAll: '전체 등급',
    selectEquipmentHint: '장비를 선택하면 능력치, 제작 트리 및 사용 캐릭터를 표시합니다.',
    loadingQuests: '퀘스트 드롭 데이터를 불러오는 중...',
    noDropsFound: '선택한 아이템을 드롭하는 퀘스트가 없습니다.',
    noSelectedItems: '하나 이상의 장비나 조각을 선택하세요.',
    searchQuestsBtn: '퀘스트 검색',
    staminaLabel: '스태미나',
    requireLevelLabel: '착용Lv',
    salePriceLabel: '판매가',
    craftableBadge: '제작 가능',
    dropTabHint: '여러 장비나 조각을 선택한 뒤 최적의 드롭 퀘스트를 검색하세요.',
    multiTargetBadge: '멀티 타겟',
    partsCount: '부위',
    targetPartsTitle: '타겟 부위별 능력치',
    partLabel: '부위',
    partBreakHp: '브레이크 HP',
    parentRawZeroHint: 'enemy_m_parts의 부위별 실제 값 표시 (부모 행은 0).',
    totalBossHp: '총 HP',
    virtualHpLabel: '가상 HP',
    scoreMultiplier: '배율',
    lapRange: '회차',
    phaseLabel: '단계',
    bossOrderLabel: '보스',
    showAllPeriods: '전체 시즌 보기',
    limitPeriodsBtn: '최근 13회',
    resistancesTitle: '상태 이상 내성',
    resistImmune: '면역',
    resistShowAll: '전체 보기',
    resistNonZeroOnly: '0 이외만',
    enemyMinionsTitle: '소환수',
    ubCoolTimeLabel: 'UB CD',
    waveEnemiesTitle: '출현 적',
    calendarOngoing: '진행 중',
    calendarUpcoming: '예정',
    calendarLongRunning: '상시 / 장기',
    calendarToday: '오늘',
    calendarNoEvents: '해당 날짜에 일정이 없습니다.',
    calendarEndsIn: '종료까지',
    calendarStartsIn: '시작까지',
    calendarAllTypes: '전체 유형',
    calendarSecretDungeon: '스페셜 던전',
    loadingPve: 'PvE 데이터를 불러오는 중...',
    noPveData: '이 데이터베이스에 데이터가 없습니다.',
    spEventSre: 'SRE 레이드',
    spEventLegion: '레기온 워',
    spEventKaiser: '카이저 인사이트',
    floorLabel: '층',
    difficultyLabel: '난이도',
    modeLabel: 'MODE',
    openEnemyDetails: '상세 보기',
    exprValues: '수치',
    exprFormulas: '수식',
    exprOriginal: '원본',
    campHalfStamina: '스태미나 반감',
    campAttemptsPlus: '도전 횟수 +%s',
    campBonusPlus: '보너스 +%s',
    campRewardX: '보상 ×%s',
    campSecretDungeon: '스페셜 던전 ',
    campDeepQuest: '심역 퀘스트 ',
    campAbyssRaid: '심연 토벌전 ',
    campLabyrinth: '여명계 라비린스 ',
    campStoryEvent: '스토리 이벤트 ',
    campRevivalEvent: '복각 이벤트 ',
    campSideStory: '사이드 스토리 ',
    campSpecialMode: '특수 퀘스트 ',
    campQuestMode: '퀘스트 ',
    damageCutPhysFlat: '%2$s이(가) 받는 물리 피해를 [%1$s] 감소시킵니다. 지속 시간 [%3$s]초.',
    damageCutMagFlat: '%2$s이(가) 받는 마법 피해를 [%1$s] 감소시킵니다. 지속 시간 [%3$s]초.',
    damageCutAllFlat: '%2$s이(가) 받는 모든 피해를 [%1$s] 감소시킵니다. 지속 시간 [%3$s]초.',
    patternLabel: '패턴',
    envMagicDust: '방마진',
    envAbsoluteIce: '절빙',
    envCursedFlame: '기화',
    modAddRemainTp: '[액션 %3$d]의 계수 %2$d을(를) [%1$s × 남은 TP]만큼 증가시킵니다.',
    modAddDebuffTypes: '[액션 %3$d]의 계수 %2$d을(를) [%1$s × %4$s의 약화 효과 종류 수]만큼 증가시킵니다.',
    modMulDamagedCount: '[액션 %3$d]의 계수 %2$d에 [%1$s × 피해를 입은 적의 수]를 곱합니다.',
    modMulOmemeCount: '[액션 %3$d]의 계수 %2$d에 [%1$s × 오메메쨩의 수]를 곱합니다.',
    ifTimeBelowTrue: '남은 전투 시간이 [%2$d]초 미만이면 [액션 %1$d]을(를) 사용합니다. ',
    ifTimeBelowFalse: '남은 전투 시간이 [%2$d]초 이상이면 [액션 %1$d]을(를) 사용합니다.',
    ifHigherAtkAllyTrue: '자신보다 물리 공격력이 높은 아군이 있으면 [액션 %1$d]을(를) 사용합니다. ',
    ifHigherAtkAllyFalse: '자신보다 물리 공격력이 높은 아군이 없으면 [액션 %1$d]을(를) 사용합니다.',
    ifBarrierCountTrue: '%2$s의 활성 배리어가 [%3$d]개 이상이면 [액션 %1$d]을(를) 사용합니다. ',
    ifBarrierCountFalse: '%2$s의 활성 배리어가 [%3$d]개 미만이면 [액션 %1$d]을(를) 사용합니다.',
    ifPhysBarrierTrue: '%2$s이(가) 물리 무효/흡수 배리어를 보유 중이면 [액션 %1$d]을(를) 사용합니다. ',
    ifPhysBarrierFalse: '%2$s이(가) 물리 무효/흡수 배리어를 보유하지 않았으면 [액션 %1$d]을(를) 사용합니다.',
    ifMagBarrierTrue: '%2$s이(가) 마법 무효/흡수 배리어를 보유 중이면 [액션 %1$d]을(를) 사용합니다. ',
    ifMagBarrierFalse: '%2$s이(가) 마법 무효/흡수 배리어를 보유하지 않았으면 [액션 %1$d]을(를) 사용합니다.',
    ifDebuffCountTrue: '%2$s의 약화 효과 종류가 [%3$d]개 이상이면 [액션 %1$d]을(를) 사용합니다. ',
    ifDebuffCountFalse: '%2$s의 약화 효과 종류가 [%3$d]개 미만이면 [액션 %1$d]을(를) 사용합니다.',
    ifHpFullTrue: '%2$s의 HP가 최대(100%%)이면 [액션 %1$d]을(를) 사용합니다. ',
    ifHpFullFalse: '%2$s의 HP가 최대가 아니면 [액션 %1$d]을(를) 사용합니다.',
    ifHpAtLeastTrue: '%2$s의 HP가 [%3$d%%] 이상이면 [액션 %1$d]을(를) 사용합니다. ',
    ifHpAtLeastFalse: '%2$s의 HP가 [%3$d%%] 미만이면 [액션 %1$d]을(를) 사용합니다.',
    ifTargetIsPhysTrue: '%2$s이(가) 물리 공격 캐릭터이면 [액션 %1$d]을(를) 사용합니다. ',
    ifTargetIsPhysFalse: '%2$s이(가) 물리 공격 캐릭터가 아니면 [액션 %1$d]을(를) 사용합니다.',
    ifFieldNotActive: '특정 필드가 활성 상태가 아니면 [액션 %1$d]을(를) 사용합니다.',
    auraPhysDmgDealt: '가하는 물리 대미지',
    auraMagDmgDealt: '가하는 마법 대미지',
    auraBuffEnhance: '버프 강화',
    auraDebuffEnhance: '디버프 강화',
    ifAuraRaised: '%1$s 증가 상태',
    ifAuraLowered: '%1$s 감소 상태',
    ifAuraUnknownRaised: '스탯 #%1$d 증가 상태',
    ifAuraUnknownLowered: '스탯 #%1$d 감소 상태',
    ifSlowed: '슬로우 상태',
    ailmentCrystallize: '결정화',
    ifAilmentState: '%1$s 상태',
    ifElementTrue: '%2$s이(가) %3$s 속성이면 [액션 %1$d]을(를) 사용합니다. ',
    ifElementFalse: '%2$s이(가) %3$s 속성이 아니면 [액션 %1$d]을(를) 사용합니다.',
    ifTargetIsPhysCountTrue: '%2$s 중 물리 공격 캐릭터가 [%3$d]명 이상이면 [액션 %1$d]을(를) 사용합니다. ',
    ifTargetIsPhysCountFalse: '%2$s 중 물리 공격 캐릭터가 [%3$d]명 미만이면 [액션 %1$d]을(를) 사용합니다.',
    ifTargetIsMagCountTrue: '%2$s 중 마법 공격 캐릭터가 [%3$d]명 이상이면 [액션 %1$d]을(를) 사용합니다. ',
    ifTargetIsMagCountFalse: '%2$s 중 마법 공격 캐릭터가 [%3$d]명 미만이면 [액션 %1$d]을(를) 사용합니다.',
    passiveSealUb: 'UB 발동',
    passiveSealTarget: '대상',
    dispelStatBuff: '%1$s 증가 효과',
    dispelStatDebuff: '%1$s 감소 효과',
    dispelSpecified: '지정 상태 효과',
    ailmentStrongStun: '강력 스턴',
    dotBlackFlame: '흑염',
    dotBoundaryThunder: '계뢰',
    dotAbsoluteAcedia: '절태령도',
    dotSacredLight: '성정의 빛',
    dotFrostbite: '동상',
    dotFrostErosion: '동식',
    noDamageEvadeBoth: '%1$s을(를) [%2$s]초 동안 물리/마법 회피 상태로 만듭니다.',
    triggerOnTargetAction: '트리거: 대상 행동 시 %1$d%% 확률로 발동.',
    triggerOnEnemyEvent: '트리거: 적 처치 또는 행동 시 %1$d%% 확률로 발동.',
    loopTriggerOnControl: '조건: [%3$s]초 내에 행동 불가, 넉백, 끌어당김을 받으면 [%1$s%%] 확률로 [액션 %2$d]을(를) 사용합니다.',
    targetLowestDef: '물리 방어력이 가장 낮은',
    targetLowestMagicDef: '마법 방어력이 가장 낮은',
    targetHighestMagicAtkExceptSelf: '자신 제외 마법 공격력이 가장 높은',
    targetHighestPhysAtkExceptSelf: '자신 제외 물리 공격력이 가장 높은 물리',
    targetMarkedId: '마크 [ID: %1$d] 대상',
    targetWithMarkId: '마크 [ID: %1$d] 보유',
    targetElemFire: '불 속성',
    targetElemWater: '물 속성',
    targetElemWind: '바람 속성',
    targetElemLight: '빛 속성',
    targetElemDark: '어둠 속성',
    targetElemFireExceptSelf: '자신 제외 불 속성',
    targetElemWaterExceptSelf: '자신 제외 물 속성',
    targetElemWindExceptSelf: '자신 제외 바람 속성',
    targetElemLightExceptSelf: '자신 제외 빛 속성',
    targetElemDarkExceptSelf: '자신 제외 어둠 속성',
    actDisableUb: '%1$s은(는) 유니온 버스트를 발동하지 않습니다.',
    actChangeSearchArea: '탐색 범위를 [%1$s](으)로 변경합니다([%2$s]초).',
    actUntargetable: '%1$s은(는) 적의 공격 대상이 되지 않습니다.',
    actAilmentGroupCharmConfuse: '혼란과 매혹',
    actAilmentGroupId: '상태 이상 그룹 [ID: %1$d]',
    actAbnormalImmunity: '%2$s이(가) 받는 %1$s을(를) [%3$s]초간 무효화합니다.',
    actMaxTimesSuffix: ' (최대 [%1$d]회)',
    actTriggerOnBuff: '%1$s이(가) 버프를 받을 때마다 [액션 %2$d]을(를) 발동합니다.',
    actTriggerOnCrit: '%1$s이(가) 크리티컬 피해를 줄 때마다 [액션 %2$d]을(를) 발동합니다.',
    actTriggerOnOther: '%2$s에 트리거 조건 [%1$d]이(가) 발생하면 [액션 %3$d]을(를) 발동합니다.',
    actSealCounterGuard1: '%3$s에게 마크 [ID: %2$d]을(를) [%1$d]개 부여([%4$s]초). 받는 피해를 [%5$s%%] 경감하고 피격 시 1개 소모해 [액션 %6$d]을(를) 발동합니다.',
    actSealCounterGuard2: '%3$s에게 마크 [ID: %2$d]을(를) [%1$d]개 부여([%4$s]초). 받는 피해를 [%5$s%%] 경감하고 피격 시 1개 소모해 [액션 %6$d], [액션 %7$d]을(를) 발동합니다.',
    actAuraByMark: '마크 [ID: %6$d] 중첩 수에 따라 %2$s의 %3$s을(를) [%4$s]%5$s %1$s시킵니다([%7$s]초).',
    actAttachment: '%1$s에게 [%2$s]초간 집착 상태를 부여합니다.',
    actEndure: '마크 [ID: %1$d] 보유 중 %2$s은(는) 치명적인 피해를 HP [%3$s](으)로 버팁니다([%4$s]초).',
    actDeathTrigger: '%1$s의 HP가 0이 되면 발동: 쓰러지지 않고 버팁니다(최대 [%2$d]회, [%3$s]초).',
    actDeathTriggerZombie: '%1$s의 HP가 0이 되면 발동: 쓰러지지 않고 좀비 상태(UB 불가)가 됩니다(최대 [%2$d]회, [%3$s]초).',
    actDefIgnore: '%2$s의 방어력을 최대 [%1$s] 무시합니다([%3$s]초).',
    actDefIgnoreRemove: '%1$s의 방어력 무시 상태를 해제합니다.',
    actFrontGuardDmgCut: '%1$s이(가) 받는 피해를 [%2$s%%] 경감합니다([%3$s]초, 마크 [ID: %4$d]; 전방에 아군이 없으면 해제).',
    actAllyShield: '%2$s에게 마크 [ID: %1$d]을(를) 부여합니다([%3$s]초). %2$s이(가) 시전자 대신 공격을 받습니다.',
    actMarkUntargetable: '마크 [ID: %1$d] 보유 중 %2$s은(는) 공격 대상이 되지 않습니다.',
    actExtendDot: '%2$s의 지속 피해 간격과 지속 시간을 [%1$s%%] 연장합니다([%3$s]초).',
    actConvertDmgToDot: '%2$s에게 마크 [ID: %1$d]을(를) 부여([%3$s]초): 받는 특정 피해의 [%4$s%%]를 [%5$s]초 지속 피해로 변환합니다.',
    actHarmony: '%1$s에게 조화 상태를 부여합니다([%2$s]초).',
    actDamageBoost: '%1$s의 데미지 부스트를 [%2$s%%] 증가시킵니다(상한 [%3$s], [%4$s]초).',
    actUbTriggerSeal: '%4$s에게 마크 [ID: %2$d]을(를) [%1$s]개 부여(상한 [%3$s], [%5$s]초). UB 발동 시 1개 소모해 [액션 %6$d]을(를) 발동합니다.',
    actPursuit: '%2$s에게 %1$s 추격 상태를 부여합니다(적중 시 [%3$s%%] 추가 피해, [%4$s]초).',
    actEnemyEffect109: '%1$s에게 보스 특수 효과 [Type 109]를 적용합니다([%2$s]초).',
    actEnemyEffect110: '%1$s에게 보스 특수 효과 [Type 110](값 [%2$s])을 적용합니다([%3$s]초).',
    actEnemyEffect112: '%1$s에게 보스 상태 [Type 112](값 [%2$s], 상한 [%3$s])를 적용합니다.',
    actEnemyEffect117: '%1$s에게 보스 특수 효과 [Type 117](배율 [%2$s])을 발동합니다.',
    actEnemyEffect119: '%1$s에게 보스 상태 [Type 119](상한 [%2$s])를 적용합니다.',
    actEnemyTrigger127: '조건 [%3$s]이(가) 임계값 [%2$s]일 때 [액션 %1$d]을(를) 발동합니다.',
    actEnemyUbDamageUp: '%1$s의 UB/스킬 피해를 [%2$s%%] 증가시킵니다([%3$s]초).',
    actExEquipBattleStart: '전투 시작 시 패시브 발동(EX 장비).',
    actExEquipTimeTrigger: '남은 전투 시간이 [%1$s]초 미만일 때 EX 장비 효과를 발동합니다.',
    searchUnitNameOnly: '유닛 이름만',
    searchExcludeAltName: '버전명 제외',
    appIconLabel: '앱 아이콘',
    appIconChangeBtn: '변경',
    appIconResetBtn: '초기화',
    appIconPickerTitle: '앱 아이콘 선택',
    appIconNeedDbHint: '캐릭터 아이콘을 선택하려면 먼저 데이터베이스를 다운로드하세요.',
    appIconDefaultName: '쿠루미 (스테이지)',
    rfBadgeActive: 'RF Lv.{lv}+',
    rfBadgeHint: 'RF @ Lv.{lv}',
    elementalWeaknessLabel: '속성 약점 배율',
    roleAll: '전체 역할',
    roleAttacker: '어태커',
    roleBreaker: '브레이커',
    roleBuffer: '버퍼',
    roleDebuffer: '디버퍼',
    roleBooster: '부스터',
    roleHealer: '힐러',
    roleTank: '탱커',
    roleJammer: '재머',
    availabilityAll: '전체',
    limitedBadge: '한정',
    permanentBadge: '통상',
    navDeepQuest: '심역 퀘스트',
    navAbyssRaid: '심연 토벌전',
    navLabyrinth: '여명계 라비린스',
    battleEffectsLabel: '전투 효과',
    knightRankLabel: '권장 기사 랭크',
    limitTimeLabel: '제한 시간',
    scoreRateLabel: '점수 배율',
    vanguardLabel: '전초 퀘스트',
    labyrinthBoss: '보스',
    labyrinthHell: 'HELL',
    labyrinthExtreme: 'EXTREME',
    labyrinthNormal: 'NORMAL',
    waveRepeatsLabel: '{n}스테이지',
    unDebuffableDefLabel: '물방 하한 (감소 불가)',
    unDebuffableMagicDefLabel: '마방 하한 (감소 불가)',
    unDebuffableDefShort: '하한',
    minDmgCutLabel: '최소 감소',
  },
};
