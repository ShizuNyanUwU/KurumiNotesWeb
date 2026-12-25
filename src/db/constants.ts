export type ServerKey = 'jp_ninon' | 'jp' | 'cn';

export interface ServerConfig {
  key: ServerKey;
  labelKey: 'serverJpNinon' | 'serverJp' | 'serverCn';
  supportsDirectCors: boolean;
  versionUrl: string;
  backupVersionUrl?: string;
  versionMethod: 'GET' | 'POST';
  regionCode?: string;
  dbDownloadUrl: string;
  backupDbDownloadUrl?: string;
  dbFileName: string;
}

export const API_URL = 'https://redive.estertion.win';
export const BACKUP_API_URL = 'https://wthee.xyz';

export const SERVER_CONFIGS: Record<ServerKey, ServerConfig> = {
  jp_ninon: {
    key: 'jp_ninon',
    labelKey: 'serverJpNinon',
    supportsDirectCors: true,
    versionUrl: 'https://roboninon.win/db/version',
    versionMethod: 'GET',
    dbDownloadUrl: 'https://roboninon.win/db/download',
    backupDbDownloadUrl: `${API_URL}/db/redive_jp.db.br`,
    dbFileName: 'redive_jp_ninon.db',
  },
  jp: {
    key: 'jp',
    labelKey: 'serverJp',
    supportsDirectCors: false,
    versionUrl: `${API_URL}/last_version_jp.json`,
    backupVersionUrl: `${BACKUP_API_URL}/pcr/api/v1/db/info/v2`,
    versionMethod: 'GET',
    regionCode: 'jp',
    dbDownloadUrl: `${API_URL}/db/redive_jp.db.br`,
    backupDbDownloadUrl: `${BACKUP_API_URL}/db/redive_jp.db.br`,
    dbFileName: 'redive_jp.db',
  },
  cn: {
    key: 'cn',
    labelKey: 'serverCn',
    supportsDirectCors: false,
    versionUrl: `${API_URL}/last_version_cn.json`,
    backupVersionUrl: `${BACKUP_API_URL}/pcr/api/v1/db/info/v2`,
    versionMethod: 'GET',
    regionCode: 'cn',
    dbDownloadUrl: `${API_URL}/db/redive_cn.db.br`,
    backupDbDownloadUrl: `${BACKUP_API_URL}/db/redive_cn.db.br`,
    dbFileName: 'redive_cn.db',
  },
};

export const SERVER_ORDER: ServerKey[] = ['jp_ninon', 'jp', 'cn'];

function normalizeBase(base: string): string {
  return (base || API_URL).replace(/\/+$/, '');
}

export function getCardUrl(prefabOrIconId: number, imageCdnBase = API_URL): string {
  return `${normalizeBase(imageCdnBase)}/card/full/${prefabOrIconId}.webp`;
}

export function getIconUrl(prefabOrIconId: number, imageCdnBase = API_URL): string {
  return `${normalizeBase(imageCdnBase)}/icon/unit/${prefabOrIconId}.webp`;
}

export function getShadowIconUrl(id: number, imageCdnBase = API_URL): string {
  return `${normalizeBase(imageCdnBase)}/icon/unit_shadow/${id}.webp`;
}

export function getSkillIconUrl(skillIconId: number, imageCdnBase = API_URL): string {
  return `${normalizeBase(imageCdnBase)}/icon/skill/${skillIconId}.webp`;
}

export function getEquipmentIconUrl(equipmentId: number, imageCdnBase = API_URL): string {
  return `${normalizeBase(imageCdnBase)}/icon/equipment/${equipmentId}.webp`;
}

export function getItemIconUrl(itemId: number, imageCdnBase = API_URL): string {
  return `${normalizeBase(imageCdnBase)}/icon/item/${itemId}.webp`;
}

export function getUnknownIconUrl(imageCdnBase = API_URL): string {
  return `${normalizeBase(imageCdnBase)}/icon/equipment/999999.webp`;
}

export const FALLBACK_ICON_DATA_URI = './icons/unknown.svg';
