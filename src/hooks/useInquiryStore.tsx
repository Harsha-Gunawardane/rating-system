
import { create } from "zustand";
import { AHP_BASELINE_WEIGHTS, RankedAgent, RatingCriteria, ShipmentDetails } from "../lib/types";

interface InquiryState {
  step: number;
  shipmentDetails: ShipmentDetails;
  criteriaWeights: RatingCriteria;
  rankedAgents: RankedAgent[];
  shortlistSize: 3 | 4 | 5;

  setStep: (step: number) => void;
  setShipmentDetails: (details: Partial<ShipmentDetails>) => void;
  setCriteriaWeights: (weights: RatingCriteria) => void;
  setRankedAgents: (agents: RankedAgent[]) => void;
  setShortlistSize: (size: 3 | 4 | 5) => void;
  resetInquiry: () => void;
}

const initialShipmentDetails: ShipmentDetails = {
  origin: "Shanghai, China",
  destination: "Colombo, Sri Lanka",
  direction: "Import",
  mode: "FCL",
  cargoType: "General",
  volume: 0,
  grossWeight: 0,
  incoterm: "FOB",
  urgency: "flexible",
  deadlineDate: "",
  notes: "",
};

export const useInquiryStore = create<InquiryState>((set) => ({
  step: 1,
  shipmentDetails: initialShipmentDetails,
  criteriaWeights: { ...AHP_BASELINE_WEIGHTS },
  rankedAgents: [],
  shortlistSize: 3,

  setStep: (step) => set({ step }),

  setShipmentDetails: (details) =>
    set((state) => ({
      shipmentDetails: { ...state.shipmentDetails, ...details },
    })),

  setCriteriaWeights: (weights) => set({ criteriaWeights: weights }),

  setRankedAgents: (agents) => set({ rankedAgents: agents }),

  setShortlistSize: (size) => set({ shortlistSize: size }),

  resetInquiry: () =>
    set({
      step: 1,
      shipmentDetails: initialShipmentDetails,
      criteriaWeights: { ...AHP_BASELINE_WEIGHTS },
      rankedAgents: [],
      shortlistSize: 3,
    }),
}));
