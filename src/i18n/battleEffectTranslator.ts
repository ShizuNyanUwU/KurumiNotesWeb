import type { Locale } from './webStrings';

function normalizeJp(s: string): string {
  return s
    .replace(/\\n/g, ' ')
    .replace(/\r?\n/g, ' ')
    .replace(/[\uFF01-\uFF5E]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
    .replace(/\u3000/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const NAME_MAP: Record<string, { en: string; zh: string; ko: string }> = {
  'ダメージカット': { en: 'Damage Cut', zh: '伤害减免', ko: '대미지 감소' },
  'ダメージ減衰': { en: 'Damage Attenuation', zh: '伤害衰减', ko: '대미지 감쇠' },
  'バトル中物理攻撃力アップ': { en: 'Mid-Battle P.ATK Up', zh: '战斗中物攻提升', ko: '전투 중 물공 증가' },
  'バトル中物理防御力アップ': { en: 'Mid-Battle P.DEF Up', zh: '战斗中物防提升', ko: '전투 중 물방 증가' },
  'バトル中魔法防御力アップ': { en: 'Mid-Battle M.DEF Up', zh: '战斗中魔防提升', ko: '전투 중 마방 증가' },
  '光属性ボーナス特大アップ': { en: 'Light Bonus XL Up', zh: '光属性加成特大提升', ko: '빛 속성 보너스 특대 증가' },
  '危険領域': { en: 'Danger Zone', zh: '危险领域', ko: '위험 영역' },
  '反撃バリア': { en: 'Counter Barrier', zh: '反击护盾', ko: '반격 배리어' },
  '呪い・呪詛継続ダメージアップ': { en: 'Curse / Hex DoT Up', zh: '诅咒/咒诅持续伤害提升', ko: '저주/주저 지속 피해 증가' },
  '最大HPダウン': { en: 'Max HP Down', zh: '最大HP降低', ko: '최대 HP 감소' },
  '毒・猛毒継続ダメージアップ': { en: 'Poison / Venom DoT Up', zh: '毒/猛毒持续伤害提升', ko: '독/맹독 지속 피해 증가' },
  '毒付与': { en: 'Inflict Poison', zh: '施加中毒', ko: '독 부여' },
  '水属性ボーナス特大アップ': { en: 'Water Bonus XL Up', zh: '水属性加成特大提升', ko: '물 속성 보너스 특대 증가' },
  '深域モンスター': { en: 'Deep Quest Monster', zh: '深域怪物', ko: '심역 몬스터' },
  '火傷付与': { en: 'Inflict Burn', zh: '施加灼烧', ko: '화상 부여' },
  '火傷継続ダメージアップ': { en: 'Burn DoT Up', zh: '灼烧持续伤害提升', ko: '화상 지속 피해 증가' },
  '火属性ボーナス特大アップ': { en: 'Fire Bonus XL Up', zh: '火属性加成特大提升', ko: '불 속성 보너스 특대 증가' },
  '物理クリティカルダメージダウン': { en: 'P.Crit Damage Down', zh: '物理暴击伤害降低', ko: '물리 크리티컬 피해 감소' },
  '物理ダメージカット': { en: 'Physical Damage Cut', zh: '物理伤害减免', ko: '물리 대미지 감소' },
  '物理攻撃力アップ': { en: 'P.ATK Up', zh: '物攻提升', ko: '물공 증가' },
  '物理攻撃力ダウン': { en: 'P.ATK Down', zh: '物攻降低', ko: '물공 감소' },
  '物理防御力アップ': { en: 'P.DEF Up', zh: '物防提升', ko: '물방 증가' },
  '物理防御力ダウン': { en: 'P.DEF Down', zh: '物防降低', ko: '물방 감소' },
  '物理防御力(ダウン不可)アップ': { en: 'P.DEF Up (Un-debuffable)', zh: '物防提升（不可降低）', ko: '물방 증가 (감소 불가)' },
  '物理防御力(ダウン不可)特大アップ': { en: 'P.DEF XL Up (Un-debuffable)', zh: '物防特大提升（不可降低）', ko: '물방 특대 증가 (감소 불가)' },
  '物理魔法クリティカルダウン': { en: 'P./M.Crit Down', zh: '物理/魔法暴击降低', ko: '물리/마법 크리티컬 감소' },
  '状態異常・アップ効果解除・速度ダウン無効': { en: 'Ailment / Dispel / Slow Immune', zh: '异常/驱散/减速免疫', ko: '상태이상/버프해제/감속 면역' },
  '全状態異常無効・ステータスアップ効果解除無効・行動速度ダウン無効': { en: 'Ailment / Dispel / Slow Immune', zh: '全异常/驱散/减速免疫', ko: '전 상태이상/버프해제/감속 면역' },
  '継続TP回復': { en: 'TP Regen', zh: '持续TP回复', ko: '지속 TP 회복' },
  '行動速度アップ': { en: 'Action Speed Up', zh: '行动速度提升', ko: '행동 속도 증가' },
  '行動速度ダウン': { en: 'Action Speed Down', zh: '行动速度降低', ko: '행동 속도 감소' },
  '調和': { en: 'Harmony', zh: '调和', ko: '조화' },
  '闇属性ボーナス特大アップ': { en: 'Dark Bonus XL Up', zh: '暗属性加成特大提升', ko: '어둠 속성 보너스 특대 증가' },
  '風属性ボーナス特大アップ': { en: 'Wind Bonus XL Up', zh: '风属性加成特大提升', ko: '바람 속성 보너스 특대 증가' },
  '魔法クリティカルダメージアップ': { en: 'M.Crit Damage Up', zh: '魔法暴击伤害提升', ko: '마법 크리티컬 피해 증가' },
  '魔法クリティカルダメージダウン': { en: 'M.Crit Damage Down', zh: '魔法暴击伤害降低', ko: '마법 크리티컬 피해 감소' },
  '魔法ダメージカット': { en: 'Magic Damage Cut', zh: '魔法伤害减免', ko: '마법 대미지 감소' },
  '魔法攻撃力アップ': { en: 'M.ATK Up', zh: '魔攻提升', ko: '마공 증가' },
  '魔法攻撃力ダウン': { en: 'M.ATK Down', zh: '魔攻降低', ko: '마공 감소' },
  '魔法防御力アップ': { en: 'M.DEF Up', zh: '魔防提升', ko: '마방 증가' },
  '魔法防御力ダウン': { en: 'M.DEF Down', zh: '魔防降低', ko: '마방 감소' },
  '魔法防御力(ダウン不可)アップ': { en: 'M.DEF Up (Un-debuffable)', zh: '魔防提升（不可降低）', ko: '마방 증가 (감소 불가)' },
  '魔法防御力(ダウン不可)特大アップ': { en: 'M.DEF XL Up (Un-debuffable)', zh: '魔防特大提升（不可降低）', ko: '마방 특대 증가 (감소 불가)' },
  'HP吸収ダウン': { en: 'HP Absorb Down', zh: 'HP吸收降低', ko: 'HP 흡수 감소' },
  'HP回復量ダウン': { en: 'HP Recovery Down', zh: 'HP回复量降低', ko: 'HP 회복량 감소' },
  'TPダウンカット': { en: 'TP Drain Cut', zh: 'TP减少减免', ko: 'TP 감소 경감' },
  'TP上昇ダウン': { en: 'TP Boost Down', zh: 'TP上升降低', ko: 'TP 상승 감소' },
  'TP上昇上限付与': { en: 'TP Boost Cap', zh: 'TP上升上限', ko: 'TP 상승 상한 부여' },
  'TP回復': { en: 'TP Recovery', zh: 'TP回复', ko: 'TP 회복' },
};

const TIER_MAP: Record<string, { en: string; zh: string; ko: string }> = {
  '絶大': { en: 'Massive', zh: '极大', ko: '극대' },
  '特大': { en: 'XL', zh: '特大', ko: '특대' },
  '大': { en: 'Large', zh: '大', ko: '대' },
  '中': { en: 'Medium', zh: '中', ko: '중' },
  '小': { en: 'Small', zh: '小', ko: '소' },
  '': { en: '', zh: '', ko: '' },
};

const ELEMENT_MAP: Record<string, { en: string; zh: string; ko: string }> = {
  '火': { en: 'Fire', zh: '火', ko: '불' },
  '水': { en: 'Water', zh: '水', ko: '물' },
  '風': { en: 'Wind', zh: '风', ko: '바람' },
  '光': { en: 'Light', zh: '光', ko: '빛' },
  '闇': { en: 'Dark', zh: '暗', ko: '어둠' },
};

const STAT_MAP: Record<string, { en: string; zh: string; ko: string }> = {
  '物理防御力': { en: 'P.DEF', zh: '物防', ko: '물방' },
  '魔法防御力': { en: 'M.DEF', zh: '魔防', ko: '마방' },
  '物理攻撃力': { en: 'P.ATK', zh: '物攻', ko: '물공' },
  '魔法攻撃力': { en: 'M.ATK', zh: '魔攻', ko: '마공' },
  '物理と魔法クリティカル': { en: 'Physical & Magic Critical', zh: '物理与魔法暴击', ko: '물리/마법 크리티컬' },
  '物理クリティカルダメージ': { en: 'Physical Crit Damage', zh: '物理暴击伤害', ko: '물리 크리티컬 피해' },
  '魔法クリティカルダメージ': { en: 'Magic Crit Damage', zh: '魔法暴击伤害', ko: '마법 크리티컬 피해' },
  '行動速度': { en: 'Action Speed', zh: '行动速度', ko: '행동 속도' },
  'HP吸収': { en: 'HP Absorb', zh: 'HP吸收', ko: 'HP 흡수' },
  'HP回復量': { en: 'HP Recovery', zh: 'HP回复量', ko: 'HP 회복량' },
  'TP上昇': { en: 'TP Boost', zh: 'TP上升', ko: 'TP 상승' },
};

const TARGET_MAP: Record<string, { en: string; zh: string; ko: string }> = {
  'すべてのキャラ': { en: 'all allies', zh: '所有己方角色', ko: '모든 아군' },
  'すべてのモンスター': { en: 'all enemies', zh: '所有敌人', ko: '모든 적' },
  '最も遠いキャラ2体': { en: 'the 2 farthest allies', zh: '最远的2名角色', ko: '가장 먼 아군 2명' },
};

const AILMENT_MAP: Record<string, { en: string; zh: string; ko: string }> = {
  '毒': { en: 'Poison', zh: '中毒', ko: '독' },
  '火傷': { en: 'Burn', zh: '灼烧', ko: '화상' },
  '毒、猛毒': { en: 'Poison / Venom', zh: '中毒/猛毒', ko: '독/맹독' },
  '呪い、呪詛': { en: 'Curse / Hex', zh: '诅咒/咒诅', ko: '저주/주저' },
};

const DMG_TYPE_MAP: Record<string, { en: string; zh: string; ko: string }> = {
  '': { en: 'damage', zh: '伤害', ko: '피해' },
  '物理': { en: 'physical damage', zh: '物理伤害', ko: '물리 피해' },
  '魔法': { en: 'magic damage', zh: '魔法伤害', ko: '마법 피해' },
  'TPダウン': { en: 'TP drain', zh: 'TP减少', ko: 'TP 감소' },
};

function tierPrefix(tierKey: string, locale: Exclude<Locale, 'ja'>): string {
  const t = TIER_MAP[tierKey]?.[locale] ?? '';
  if (!t) return '';
  return locale === 'en' ? `${t}ly ` : t;
}

export function translateBattleEffectName(rawName: string, locale: Locale): string {
  if (!rawName || locale === 'ja') return rawName;
  const norm = normalizeJp(rawName);
  return NAME_MAP[norm]?.[locale] ?? rawName;
}

export function translateBattleEffectDesc(rawDesc: string, locale: Locale): string {
  if (!rawDesc || locale === 'ja') return rawDesc;
  const d = normalizeJp(rawDesc);

  // 1. TP boost cap
  let m = /^バトル開始時、すべてのキャラのTP上昇の上限値を(\d+)にする。$/.exec(d);
  if (m) {
    if (locale === 'en') return `At battle start, caps all allies' TP Boost at ${m[1]}.`;
    if (locale === 'zh') return `战斗开始时，所有己方角色的TP上升上限设为 ${m[1]}。`;
    return `전투 시작 시 모든 아군의 TP 상승 상한을 ${m[1]}(으)로 제한합니다.`;
  }

  // 2. Damage attenuation (Deep Quest / Abyss Raid)
  if (d === 'すべてのモンスターが一度の行動で受けるダメージ値を減衰させる。ダメージ値が上昇するほど減衰率も上昇する。') {
    if (locale === 'en') return 'Reduces damage taken by all enemies per action. Attenuation scales up with higher damage.';
    if (locale === 'zh') return '衰减所有敌人单次行动受到的伤害。伤害越高，衰减率越高。';
    return '모든 적이 한 번의 행동으로 받는 피해를 감쇠시킵니다. 피해량이 높을수록 감쇠율도 증가합니다.';
  }

  // 3. Elemental bonus (4+ allies)
  m = /^([火水風光闇])属性のキャラが4体以上編成されているとき、キャラの属性ボーナスが強化される。[火水風光闇]属性以外の属性ボーナスを無効化する。$/.exec(d);
  if (m) {
    const el = ELEMENT_MAP[m[1]][locale];
    if (locale === 'en') return `With 4+ ${el} allies, boosts ${el} elemental bonus and disables all other elemental bonuses.`;
    if (locale === 'zh') return `编队中有4名以上${el}属性角色时，强化${el}属性加成并使其他属性加成无效。`;
    return `${el} 속성 캐릭터가 4명 이상 편성된 경우 ${el} 속성 보너스를 강화하고 다른 속성 보너스를 무효화합니다.`;
  }

  // 4. Danger Zone (quoted effect list)
  m = /^バトル中、(.+)効果が発動する。$/.exec(d);
  if (m) {
    const quoted = [...m[1].matchAll(/「([^」]+)」/g)].map((x) => translateBattleEffectName(x[1], locale));
    if (quoted.length > 0) {
      const list = quoted.join(', ');
      if (locale === 'en') return `During battle, activates: ${list}.`;
      if (locale === 'zh') return `战斗中发动以下效果：${list}。`;
      return `전투 중 다음 효과가 발동합니다: ${list}.`;
    }
  }

  // 5. Cut % (optional duration)
  m = /^バトル開始時、すべてのモンスターが(?:(\d+)秒間)?(物理|魔法|TPダウン)?(?:ダメージ)?\s*(\d+)%カット状態になる。$/.exec(d);
  if (m) {
    const dur = m[1];
    const kindKey = m[2] ?? '';
    const pct = m[3];
    const kind = DMG_TYPE_MAP[kindKey]?.[locale] ?? DMG_TYPE_MAP[''][locale];
    if (locale === 'en') return `At battle start, all enemies gain ${pct}% ${kind} cut${dur ? ` for ${dur}s` : ''}.`;
    if (locale === 'zh') return `战斗开始时，所有敌人获得 ${pct}% ${kind}减免${dur ? `（${dur}秒）` : ''}。`;
    return `전투 시작 시 모든 적이 ${dur ? `${dur}초간 ` : ''}${kind} ${pct}% 감소 상태가 됩니다.`;
  }

  // 6. Un-debuffable P.DEF/M.DEF up
  m = /^バトル開始時、すべてのモンスターの(物理防御力|魔法防御力)を(絶大|特大|大|中|小)?アップさせる。この効果は(?:物理|魔法)防御力ダウンの影響を受けない。$/.exec(d);
  if (m) {
    const stat = STAT_MAP[m[1]][locale];
    const tier = TIER_MAP[m[2] ?? ''][locale];
    if (locale === 'en') return `At battle start, increases all enemies' ${stat}${tier ? ` (${tier})` : ''}. Cannot be reduced by DEF-down effects.`;
    if (locale === 'zh') return `战斗开始时，${tier}提升所有敌人的${stat}。此效果不受防御力降低影响。`;
    return `전투 시작 시 모든 적의 ${stat}을(를) ${tier ? `${tier} ` : ''}증가시킵니다. 방어력 감소의 영향을 받지 않습니다.`;
  }

  // 7. Generic stat up/down (battle start or after 45s)
  m = /^バトル開始(\d+秒後|時)、(すべてのキャラ|すべてのモンスター|最も遠いキャラ2体)の(物理防御力|魔法防御力|物理攻撃力|魔法攻撃力|物理と魔法クリティカル|物理クリティカルダメージ|魔法クリティカルダメージ|行動速度|HP吸収|HP回復量|TP上昇)を(絶大|特大|大|中|小)?(アップ|ダウン)させる。$/.exec(d);
  if (m) {
    const timing = m[1] === '時'
      ? (locale === 'en' ? 'At battle start' : locale === 'zh' ? '战斗开始时' : '전투 시작 시')
      : (locale === 'en' ? `${m[1].replace('秒後', 's after battle start')}` : locale === 'zh' ? `战斗开始 ${m[1].replace('秒後', '秒后')}` : `전투 시작 ${m[1].replace('秒後', '초 후')}`);
    const target = TARGET_MAP[m[2]][locale];
    const stat = STAT_MAP[m[3]][locale];
    const tier = TIER_MAP[m[4] ?? ''][locale];
    const dir = m[5] === 'アップ'
      ? (locale === 'en' ? 'increases' : locale === 'zh' ? '提升' : '증가')
      : (locale === 'en' ? 'decreases' : locale === 'zh' ? '降低' : '감소');
    if (locale === 'en') return `${timing}, ${dir} ${stat} of ${target}${tier ? ` (${tier})` : ''}.`;
    if (locale === 'zh') return `${timing}，${tier}${dir}${target}的${stat}。`;
    return `${timing}, ${target}의 ${stat}을(를) ${tier ? `${tier} ` : ''}${dir}시킵니다.`;
  }

  // 8. Max HP down %
  m = /^バトル開始時、すべてのキャラの最大HPを(\d+)%ダウンさせる。$/.exec(d);
  if (m) {
    if (locale === 'en') return `At battle start, reduces all allies' Max HP by ${m[1]}%.`;
    if (locale === 'zh') return `战斗开始时，所有己方角色的最大HP降低 ${m[1]}%。`;
    return `전투 시작 시 모든 아군의 최대 HP를 ${m[1]}% 감소시킵니다.`;
  }

  // 9. Counter barrier
  m = /^バトル開始時、すべてのモンスターに攻撃してきたキャラに(\d+)ダメージを与える反撃バリアを(\d+)つ付与する。$/.exec(d);
  if (m) {
    if (locale === 'en') return `At battle start, grants all enemies ${m[2]} counter barriers dealing ${m[1]} damage to attackers.`;
    if (locale === 'zh') return `战斗开始时，赋予所有敌人 ${m[2]} 个反击护盾，对攻击者造成 ${m[1]} 伤害。`;
    return `전투 시작 시 모든 적에게 공격자에게 ${m[1]} 피해를 주는 반격 배리어 ${m[2]}개를 부여합니다.`;
  }

  // 10. TP regen
  m = /^バトル開始時、すべてのモンスターに継続TP(絶大|特大|大|中|小)?回復状態を付与する。$/.exec(d);
  if (m) {
    const tier = TIER_MAP[m[1] ?? ''][locale];
    if (locale === 'en') return `At battle start, grants all enemies continuous TP recovery${tier ? ` (${tier})` : ''}.`;
    if (locale === 'zh') return `战斗开始时，赋予所有敌人持续TP${tier}回复状态。`;
    return `전투 시작 시 모든 적에게 지속 TP ${tier ? `${tier} ` : ''}회복 상태를 부여합니다.`;
  }

  // 11. Instant TP recovery
  m = /^バトル開始時、すべてのモンスターのTPを(絶大|特大|大|中|小)?回復。$/.exec(d);
  if (m) {
    const tier = TIER_MAP[m[1] ?? ''][locale];
    if (locale === 'en') return `At battle start, restores TP of all enemies${tier ? ` (${tier})` : ''}.`;
    if (locale === 'zh') return `战斗开始时，${tier}回复所有敌人的TP。`;
    return `전투 시작 시 모든 적의 TP를 ${tier ? `${tier} ` : ''}회복합니다.`;
  }

  // 12. Inflict Poison / Burn
  m = /^バトル開始時、すべてのキャラに(毒|火傷)状態を付与する。$/.exec(d);
  if (m) {
    const ail = AILMENT_MAP[m[1]][locale];
    if (locale === 'en') return `At battle start, inflicts ${ail} on all allies.`;
    if (locale === 'zh') return `战斗开始时，对所有己方角色施加${ail}状态。`;
    return `전투 시작 시 모든 아군에게 ${ail} 상태를 부여합니다.`;
  }

  // 13. DoT up
  m = /^バトル開始時、すべてのモンスターが受ける(毒、猛毒|呪い、呪詛|火傷)状態の継続ダメージをアップさせる。$/.exec(d);
  if (m) {
    const ail = AILMENT_MAP[m[1]][locale];
    if (locale === 'en') return `At battle start, increases ${ail} DoT damage taken by all enemies.`;
    if (locale === 'zh') return `战斗开始时，提升所有敌人受到的${ail}持续伤害。`;
    return `전투 시작 시 모든 적이 받는 ${ail} 지속 피해를 증가시킵니다.`;
  }

  // 14. Full ailment / dispel / slow immunity
  if (d === 'すべてのモンスターが全状態異常無効・ステータスアップ効果解除無効・行動速度ダウン無効になる。') {
    if (locale === 'en') return 'All enemies become immune to all ailments, buff dispels, and action speed reductions.';
    if (locale === 'zh') return '所有敌人免疫全异常状态、增益驱散与行动速度降低。';
    return '모든 적이 전 상태이상, 버프 해제, 행동 속도 감소에 면역이 됩니다.';
  }

  // 15. Harmony
  if (d === 'すべてのモンスターを調和状態にする。' || d === 'バトル開始時、すべてのモンスターを調和状態にする。') {
    if (locale === 'en') return 'At battle start, puts all enemies into Harmony state.';
    if (locale === 'zh') return '战斗开始时，使所有敌人进入调和状态。';
    return '전투 시작 시 모든 적을 조화 상태로 만듭니다.';
  }

  // Keep unused helper reference eliminated cleanly
  void tierPrefix;
  return rawDesc;
}
