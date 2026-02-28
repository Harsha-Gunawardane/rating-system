export type ShipmentMode = 'LCL' | 'FCL' | 'Air' | 'Courier';
export type ShipmentDirection = 'Import' | 'Export' | 'Transshipment';
export type CargoType = 'General' | 'DG' | 'Fragile' | 'High Value';

export type Incoterm = 
  | 'EXW' | 'FCA' | 'FAS' | 'FOB' 
  | 'CFR' | 'CIF' | 'CPT' | 'CIP' 
  | 'DAP' | 'DPU' | 'DDP';

export interface ShipmentDetails {
  origin: string;
  destination: string;
  direction: ShipmentDirection;
  mode: ShipmentMode;
  cargoType: CargoType;
  volume: number;
  grossWeight: number;
  incoterm: Incoterm;
  urgency: 'deadline' | 'flexible';
  deadlineDate?: string;
  notes: string;
}

export interface RatingCriteria {
  costCompetitiveness: number;
  onTimeDelivery: number;
  reliability: number;
  transparency: number;
  serviceQuality: number;
  flexibilityCommunication: number;
}

export interface AgentRatings {
  costCompetitiveness: number;
  onTimeDelivery: number;
  reliability: number;
  transparency: number;
  serviceQuality: number;
  flexibilityCommunication: number;
}

export interface CriteriaWeights {
  costCompetitiveness: number;
  onTimeDelivery: number;
  reliability: number;
  transparency: number;
  serviceQuality: number;
  flexibilityCommunication: number;
}

export interface Agent {
  id: string;
  name: string;
  country: string;
  city: string;
  ratings: AgentRatings;
  automationEnabled: boolean;
  createdAt: string;
  lastUpdated: string;
}

export interface RankedAgent extends Agent {
  topsisScore: number;
  rank: number;
  isShortlisted: boolean;
  topContributingCriteria: string[];
  strengths: string[];
  riskNotes: string[];
}

export interface Inquiry {
  id: string;
  createdAt: string;
  shipmentDetails: ShipmentDetails;
  criteriaWeights: CriteriaWeights;
  rankedAgents: RankedAgent[];
  shortlistSize: 3 | 4 | 5;
  status: 'draft' | 'completed' | 'archived';
}

// AHP baseline weights (pre-calculated)
export const AHP_BASELINE_WEIGHTS: RatingCriteria = {
  costCompetitiveness: 0.22,
  onTimeDelivery: 0.20,
  reliability: 0.18,
  transparency: 0.12,
  serviceQuality: 0.15,
  flexibilityCommunication: 0.13,
};

export const CRITERIA_LABELS: Record<keyof RatingCriteria, string> = {
  costCompetitiveness: 'Cost Competitiveness',
  onTimeDelivery: 'On-Time Delivery',
  reliability: 'Reliability',
  transparency: 'Transparency',
  serviceQuality: 'Service Quality',
  flexibilityCommunication: 'Flexibility & Communication',
};

export const INCOTERMS: Incoterm[] = [
  'EXW', 'FCA', 'FAS', 'FOB',
  'CFR', 'CIF', 'CPT', 'CIP',
  'DAP', 'DPU', 'DDP'
];

export const SHIPMENT_MODES: ShipmentMode[] = ['LCL', 'FCL', 'Air', 'Courier'];
export const SHIPMENT_DIRECTIONS: ShipmentDirection[] = ['Import', 'Export', 'Transshipment'];
export const CARGO_TYPES: CargoType[] = ['General', 'DG', 'Fragile', 'High Value'];
