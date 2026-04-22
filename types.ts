// Enums must be standard enums, not const enums
export enum SearchType {
  PHONE = 'PHONE',
  ADDRESS = 'ADDRESS',
  NAME = 'NAME',
  SOCIAL_MEDIA = 'SOCIAL_MEDIA',
  EMAIL = 'EMAIL'
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface PlatformHit {
  platform: string;
  status: 'FOUND' | 'NOT_FOUND' | 'PRIVATE';
  url?: string;
}

export interface IndividualMatch {
  name: string;
  ageRange?: string;
  location: string;
  jobTitle?: string;
  socials?: string[];
  emailHints?: string[];
  reliabilityScore: number;
  verificationStatus: 'VERIFIED_PUBLIC_RECORD' | 'INFERRED_FROM_WEB' | 'PROBABILISTIC_MATCH' | 'NOT_FOUND';
  summary: string;
  residentType?: 'CURRENT_RESIDENT' | 'PAST_RESIDENT' | 'PROPERTY_OWNER' | 'ASSOCIATED_ENTITY';
  contributingSources?: string[];
  aliases?: string[];
  relatives?: string[];
  phoneSocialDiscovery?: string[]; 
  emailBreaches?: string[];
  evidence?: string;
  discoveryMatrix?: PlatformHit[]; // Track real-time hits across platforms
}

export interface OsintReportData {
  isValid: boolean;
  matches: IndividualMatch[];
  associatedPeople: string[];
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'UNKNOWN';
  globalAnalysis: string; 
}

export interface OsintResult {
  data: OsintReportData;
  sources: GroundingSource[];
}

export interface HistoryItem {
  id: string;
  query: string;
  type: SearchType;
  timestamp: number;
}