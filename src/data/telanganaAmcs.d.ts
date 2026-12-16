export interface TelanganaActSummary {
  actName: string;
  totalAmcs: number;
  totalSubYards: number;
  totalEnamMandis: number;
  sourceDomain: string;
}

export interface TelanganaHub {
  name: string;
  district: string;
  coords: { lat: number; lng: number };
  highway: string;
  keyCommodities: string[];
  isEnam: boolean;
  priceMultiplier: number;
  handlingExpenseRs: number;
}

export interface TelanganaDistrictData {
  name: string;
  coords: { lat: number; lng: number };
  highway: string;
  places: string[];
  amcs: string[];
  keyCommodities: string[];
}

export declare const TELANGANA_ACT_SUMMARY: TelanganaActSummary;
export declare const TELANGANA_ENAM_MANDIS: Set<string>;
export declare const TELANGANA_MAJOR_HUBS: TelanganaHub[];
export declare const TELANGANA_DISTRICTS: TelanganaDistrictData[];
