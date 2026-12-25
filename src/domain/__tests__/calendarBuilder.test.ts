import { describe, expect, it } from 'vitest';
import {
  CampaignType,
  buildCalendarEvent,
  classifyEvents,
  formatCountdown,
  getEffectiveEndDate,
  getEventsForDate,
  parseCampaignType,
  parsePcrDateTime,
  toDateKey,
} from '../CalendarBuilder';

describe('CalendarBuilder', () => {
  it('parses PCR timestamps including single-digit fields and trailing NBSP', () => {
    const d = parsePcrDateTime('2027/1/9 04:59:59\u00A0');
    expect(d).not.toBeNull();
    expect(d!.getFullYear()).toBe(2027);
    expect(d!.getMonth()).toBe(0);
    expect(d!.getDate()).toBe(9);
    expect(d!.getHours()).toBe(4);
    expect(d!.getMinutes()).toBe(59);
    expect(d!.getSeconds()).toBe(59);
  });

  it('applies the 05:00 daily reset rule to end dates', () => {
    const before5 = parsePcrDateTime('2027/1/9 04:59:59')!;
    expect(toDateKey(getEffectiveEndDate(before5))).toBe('20270108');

    const at5 = parsePcrDateTime('2027/1/9 05:00:00')!;
    expect(toDateKey(getEffectiveEndDate(at5))).toBe('20270109');

    const afternoon = parsePcrDateTime('2027/1/9 14:59:59')!;
    expect(toDateKey(getEffectiveEndDate(afternoon))).toBe('20270109');
  });

  it('builds visible campaign events and respects campaign categories', () => {
    expect(parseCampaignType(31)).toBe(CampaignType.dropAmountNormal);
    expect(parseCampaignType(32)).toBe(CampaignType.dropAmountHard);
    expect(parseCampaignType(45)).toBe(CampaignType.manaDungeon);
    expect(parseCampaignType(9999)).toBe(CampaignType.none);

    const normalDrop = buildCalendarEvent({
      id: 3732,
      type: 'campaign',
      campaignCategory: 31,
      value: 3000,
      startTimeStr: '2026/12/24 12:00:00',
      endTimeStr: '2027/1/9 04:59:59\u00A0',
    });
    expect(normalDrop).not.toBeNull();
    expect(normalDrop!.isVisibleInGrid).toBe(true);
    expect(normalDrop!.multiplier).toBe('3');
    expect(normalDrop!.endDateKey).toBe('20270108');
    expect(getEventsForDate([normalDrop!], '20270108')).toHaveLength(1);
    expect(getEventsForDate([normalDrop!], '20270109')).toHaveLength(0);

    const manaNormal = buildCalendarEvent({
      id: 3733,
      type: 'campaign',
      campaignCategory: 41,
      value: 2000,
      startTimeStr: '2026/12/24 12:00:00',
      endTimeStr: '2027/1/9 04:59:59',
    });
    expect(manaNormal!.isVisibleInGrid).toBe(false);
    expect(manaNormal!.isLongRunning).toBe(false);
  });

  it('flags permanent events (>365 days) as longRunning', () => {
    const tower = buildCalendarEvent({
      id: 1057,
      type: 'tower',
      startTimeStr: '2025/10/15 15:00:00',
      endTimeStr: '2030/04/01 14:59:59',
    });
    expect(tower).not.toBeNull();
    expect(tower!.isLongRunning).toBe(true);
    expect(tower!.isVisibleInGrid).toBe(false);

    const ongoing = buildCalendarEvent({
      id: 1106,
      type: 'clan_battle',
      startTimeStr: '2026/12/20 05:00:00',
      endTimeStr: '2026/12/26 23:59:59',
    })!;
    const upcoming = buildCalendarEvent({
      id: 47,
      type: 'gacha',
      startTimeStr: '2026/12/28 05:00:00',
      endTimeStr: '2027/01/05 04:59:59',
    })!;
    const past = buildCalendarEvent({
      id: 1105,
      type: 'clan_battle',
      startTimeStr: '2026/11/20 05:00:00',
      endTimeStr: '2026/11/26 23:59:59',
    })!;

    const res = classifyEvents([tower!, ongoing, upcoming, past], new Date(2026, 11, 24, 12, 0, 0));
    expect(res.longRunning.map((e) => e.id)).toEqual([1057]);
    expect(res.ongoing.map((e) => e.id)).toEqual([1106]);
    expect(res.upcoming.map((e) => e.id)).toEqual([47]);
  });

  it('formats countdowns accurately', () => {
    const now = 1_000_000;
    expect(formatCountdown(now + (2 * 86400 + 3 * 3600 + 4 * 60 + 5) * 1000, now)).toBe(
      '2d 03:04:05',
    );
    expect(formatCountdown(now + (5 * 60 + 9) * 1000, now)).toBe('00:05:09');
    expect(formatCountdown(now - 5000, now)).toBe('00:00:00');
  });

  it('maps newly added JP campaign categories without OthersOthers', () => {
    const samples = [
      { id: 1, category: 11, value: 50, systemId: 101, iconImage: 11, expect: 'Half Stamina' },
      { id: 2, category: 1111, value: 50, systemId: 7114, iconImage: 10, expect: 'Half Stamina' },
      { id: 3, category: 75, value: 3, systemId: 102, iconImage: 90, expect: 'Attempts +3' },
      { id: 4, category: 76, value: 3, systemId: 111, iconImage: 90, expect: 'Attempts +3' },
      { id: 5, category: 662, value: 5, systemId: 130, iconImage: 90, expect: 'Attempts +5' },
      { id: 6, category: 100, value: 2500, systemId: 8004, iconImage: 100, expect: 'Master Coin ×2.5' },
      { id: 7, category: 101, value: 1500, systemId: 8005, iconImage: 100, expect: 'Master Coin ×1.5' },
      { id: 8, category: 621, value: 2000, systemId: 130, iconImage: 30, expect: 'Deep Quest' },
      { id: 9, category: 711, value: 1500, systemId: 132, iconImage: 80, expect: 'Abyss Raid' },
      { id: 10, category: 712, value: 2500, systemId: 132, iconImage: 100, expect: 'Master Coin ×2.5' },
      { id: 11, category: 901, value: 1, systemId: 136, iconImage: 170, expect: 'Dawn Labyrinth' },
      { id: 12, category: 9999, value: 2000, systemId: 130, iconImage: 30, expect: 'Deep Quest' },
      { id: 13, category: 9998, value: 2, systemId: 9999, iconImage: 0, expect: 'Bonus +2' },
    ];
    for (const s of samples) {
      const ev = buildCalendarEvent({
        id: s.id,
        type: 'campaign',
        campaignCategory: s.category,
        value: s.value,
        systemId: s.systemId,
        iconImage: s.iconImage,
        startTimeStr: '2026/12/24 05:00:00',
        endTimeStr: '2027/01/09 04:59:59',
      });
      expect(ev, `cat=${s.category}`).not.toBeNull();
      expect(ev!.title, `cat=${s.category} no OthersOthers`).not.toMatch(/others/i);
      expect(ev!.title, `cat=${s.category}`).toContain(s.expect);
    }
  });
});
