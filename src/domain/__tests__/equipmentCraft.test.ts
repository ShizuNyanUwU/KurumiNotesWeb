import { describe, expect, it } from 'vitest';
import { Equipment } from '../Equipment';
import { buildCraftTree, getLeafMaterials } from '../EquipmentCraft';
import { Property } from '../Property';

describe('EquipmentCraft recursive tree & leaf materials', () => {
  it('multiplies nested craft requirements accurately and guards against cycles', () => {
    const pieceA = { equipmentId: 113001, equipmentName: 'Piece A' };
    const pieceB = { equipmentId: 113002, equipmentName: 'Piece B' };

    const subEq = new Equipment(
      101002,
      'Sub Sword',
      '',
      1,
      1,
      0,
      0,
      1,
      0,
      new Property(),
      [],
      '',
      10,
      [
        { itemId: 113001, consumeNum: 5, isEquipment: false },
        { itemId: 113002, consumeNum: 2, isEquipment: false },
      ],
    );

    const topEq = new Equipment(
      101001,
      'Top Blade',
      '',
      2,
      1,
      0,
      0,
      10,
      3,
      new Property(),
      [],
      '',
      20,
      [
        { itemId: 101002, consumeNum: 2, isEquipment: true },
        { itemId: 113001, consumeNum: 3, isEquipment: false },
      ],
    );

    const eqMap = { 101001: topEq, 101002: subEq };
    const pieceMap = { 113001: pieceA, 113002: pieceB };

    const tree = buildCraftTree(101001, eqMap, pieceMap);
    expect(tree.children).toHaveLength(2);
    expect(tree.children[0].count).toBe(2);
    expect(tree.children[0].children[0].count).toBe(10); // 2 * 5

    // Total Piece A = 2*5 + 3 = 13; Piece B = 2*2 = 4
    const leaves = getLeafMaterials(101001, eqMap, pieceMap);
    expect(leaves).toEqual([
      { itemId: 113001, name: 'Piece A', count: 13, isEquipment: false },
      { itemId: 113002, name: 'Piece B', count: 4, isEquipment: false },
    ]);

    // Cycle safety check
    subEq.craftRequirements.push({ itemId: 101001, consumeNum: 1, isEquipment: true });
    expect(() => buildCraftTree(101001, eqMap, pieceMap)).not.toThrow();
    expect(() => getLeafMaterials(101001, eqMap, pieceMap)).not.toThrow();
  });
});
