import { describe, expect, it } from 'vitest';
import {
  translateBattleEffectDesc,
  translateBattleEffectName,
} from '../battleEffectTranslator';

const CJK_RE = /[\u3040-\u30ff\u4e00-\u9faf]/;

describe('battleEffectTranslator', () => {
  it('translates common Deep Quest and Abyss Raid effect names cleanly in EN/ZH/KO', () => {
    const cases: [string, string][] = [
      ['ＴＰ上昇上限付与', 'TP Boost Cap'],
      ['ＨＰ吸収ダウン', 'HP Absorb Down'],
      ['物理防御力（ダウン不可）アップ', 'P.DEF Up (Un-debuffable)'],
      ['魔法防御力（ダウン不可）アップ', 'M.DEF Up (Un-debuffable)'],
      ['深域モンスター', 'Deep Quest Monster'],
      ['ＴＰダウンカット', 'TP Drain Cut'],
      ['ダメージ減衰', 'Damage Attenuation'],
      ['ダメージカット', 'Damage Cut'],
      ['火属性ボーナス特大アップ', 'Fire Bonus XL Up'],
      ['危険領域', 'Danger Zone'],
    ];
    for (const [jp, en] of cases) {
      expect(translateBattleEffectName(jp, 'en')).toBe(en);
      expect(translateBattleEffectName(jp, 'ja')).toBe(jp);
      expect(translateBattleEffectName(jp, 'zh')).not.toBe(jp);
      expect(translateBattleEffectName(jp, 'ko')).not.toBe(jp);
    }
  });

  it('translates recurring battle effect descriptions in EN without JP leaks', () => {
    const descs = [
      'バトル開始時、すべてのキャラのＴＰ上昇の上限値を150にする。',
      'すべてのモンスターが一度の行動で受けるダメージ値を減衰させる。ダメージ値が上昇するほど減衰率も上昇する。',
      '火属性のキャラが４体以上編成されているとき、キャラの属性ボーナスが強化される。火属性以外の属性ボーナスを無効化する。',
      'バトル開始時、すべてのモンスターがＴＰダウン\\n100％カット状態になる。',
      'バトル開始時、すべてのモンスターがダメージ\\n10％カット状態になる。',
      'バトル開始時、すべてのモンスターが60秒間ダメージ99％カット状態になる。',
      'バトル中、「ダメージカット」、「毒・猛毒継続ダメージアップ」効果が発動する。',
      'バトル開始45秒後、すべてのモンスターの物理防御力を大アップさせる。',
      'バトル開始時、すべてのモンスターに攻撃してきたキャラに20000ダメージを与える反撃バリアを５つ付与する。',
    ];
    for (const d of descs) {
      const en = translateBattleEffectDesc(d, 'en');
      expect(CJK_RE.test(en), `JP leak in: ${d} => ${en}`).toBe(false);
    }
  });
});
