import { Property } from './Property';

export interface CraftRequirement {
  itemId: number;
  consumeNum: number;
  isEquipment: boolean;
}

export class Equipment {
  constructor(
    public readonly equipmentId: number,
    public readonly equipmentName: string,
    public readonly description: string,
    public readonly promotionLevel: number,
    public readonly craftFlg: number,
    public readonly equipmentEnhancePoint: number,
    public readonly salePrice: number,
    public readonly requireLevel: number,
    public readonly maxEnhanceLevel: number,
    public readonly equipmentProperty: Property,
    public readonly equipmentEnhanceRates: Property[],
    public readonly catalog: string,
    public readonly rarity: number,
    public readonly craftRequirements: CraftRequirement[] = [],
  ) {}

  static readonly UNIQUE_RANGE_MIN = 130000;
  static readonly UNIQUE_RANGE_MAX = 139999;

  get isUniqueEquipment(): boolean {
    return (
      this.equipmentId >= Equipment.UNIQUE_RANGE_MIN &&
      this.equipmentId <= Equipment.UNIQUE_RANGE_MAX
    );
  }

  getCeiledProperty(): Property {
    return this.getEnhancedProperty(this.maxEnhanceLevel);
  }

  /** Matches Equipment.kt getEnhancedProperty(level) exactly. */
  getEnhancedProperty(level: number): Property {
    if (level < 0) return new Property();
    if (this.equipmentEnhanceRates.length === 0) {
      return this.equipmentProperty.getCeiled();
    }
    if (this.isUniqueEquipment && this.equipmentId % 10 === 1) {
      if (level <= 0) return new Property();
      if (level <= 260 || this.equipmentEnhanceRates.length === 1) {
        return this.equipmentProperty
          .plus(this.equipmentEnhanceRates[0].multiply(level - 1))
          .getCeiled();
      }
      return this.equipmentProperty
        .plus(this.equipmentEnhanceRates[0].multiply(259))
        .getCeiled()
        .plus(this.equipmentEnhanceRates[1].multiply(level - 260))
        .getCeiled();
    }
    if (this.isUniqueEquipment && this.equipmentId % 10 === 2) {
      if (level <= 0) return new Property();
      return this.equipmentProperty
        .plus(this.equipmentEnhanceRates[0].multiply(level))
        .getCeiled();
    }
    return this.equipmentProperty
      .plus(this.equipmentEnhanceRates[0].multiply(level))
      .getCeiled();
  }

  static empty(): Equipment {
    return new Equipment(
      999999,
      'Unimplemented',
      '',
      0,
      0,
      0,
      0,
      0,
      0,
      new Property(),
      [new Property(), new Property()],
      '',
      0,
      [],
    );
  }
}
