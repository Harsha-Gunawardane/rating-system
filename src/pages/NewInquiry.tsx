import { useEffect } from "react";
import { CriteriaWeightsForm } from "../components/inquiry/CriteriaWeightsForm";
import { ResultsView } from "../components/inquiry/ResultsView";
import { ShipmentDetailsForm } from "../components/inquiry/ShipmentDetailsForm";
import { StepIndicator } from "../components/inquiry/StepIndicator";
import { Layout } from "../components/layout/Layout";
import { useInquiryStore } from "../hooks/useInquiryStore";

const steps = [
  { number: 1, label: "Shipment Details" },
  { number: 2, label: "Priorities" },
  { number: 3, label: "Results" },
];

export default function NewInquiry() {
  const { step, resetInquiry } = useInquiryStore();

  useEffect(() => {
    // Reset when component mounts for a fresh start
    resetInquiry();
  }, [resetInquiry]);

  return (
    <Layout>
      <div className="py-4">
        <StepIndicator currentStep={step} steps={steps} />

        {step === 1 && <ShipmentDetailsForm />}
        {step === 2 && <CriteriaWeightsForm />}
        {step === 3 && <ResultsView />}
      </div>
    </Layout>
  );
}
