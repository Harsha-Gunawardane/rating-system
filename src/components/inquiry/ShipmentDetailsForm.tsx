import { ArrowRight, MapPin, Package } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import { CARGO_TYPES, CargoType, Incoterm, INCOTERMS, SHIPMENT_DIRECTIONS, SHIPMENT_MODES, ShipmentDirection, ShipmentMode } from "../../lib/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Textarea } from "../ui/textarea";
import { Button } from "../ui/button";
import { useInquiryStore } from "../../hooks/useInquiryStore";

export function ShipmentDetailsForm() {
  const { shipmentDetails, setShipmentDetails, setStep } = useInquiryStore();

  const handleNext = () => {
    setStep(2);
  };

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <Card className="border-border/50 shadow-card">
        <CardHeader className="border-b border-border/50">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10 text-accent">
              <Package className="h-5 w-5" />
            </div>
            <CardTitle>Shipment Details</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          {/* Origin & Destination */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="origin" className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-accent" />
                Origin
              </Label>
              <Input
                id="origin"
                value={shipmentDetails.origin}
                onChange={(e) => setShipmentDetails({ origin: e.target.value })}
                placeholder="e.g., Shanghai, China"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="destination" className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-accent" />
                Destination
              </Label>
              <Input
                id="destination"
                value={shipmentDetails.destination}
                onChange={(e) =>
                  setShipmentDetails({ destination: e.target.value })
                }
                placeholder="e.g., Colombo, Sri Lanka"
              />
            </div>
          </div>

          {/* Direction */}
          <div className="space-y-2">
            <Label>Shipment Direction</Label>
            <RadioGroup
              value={shipmentDetails.direction}
              onValueChange={(value) =>
                setShipmentDetails({ direction: value as ShipmentDirection })
              }
              className="flex flex-wrap gap-4"
            >
              {SHIPMENT_DIRECTIONS.map((dir) => (
                <div key={dir} className="flex items-center space-x-2">
                  <RadioGroupItem value={dir} id={`dir-${dir}`} />
                  <Label htmlFor={`dir-${dir}`} className="cursor-pointer">
                    {dir}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          {/* Mode & Cargo Type */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Shipment Mode</Label>
              <Select
                value={shipmentDetails.mode}
                onValueChange={(value) =>
                  setShipmentDetails({ mode: value as ShipmentMode })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select mode" />
                </SelectTrigger>
                <SelectContent>
                  {SHIPMENT_MODES.map((mode) => (
                    <SelectItem key={mode} value={mode}>
                      {mode === "LCL"
                        ? "Sea - LCL"
                        : mode === "FCL"
                          ? "Sea - FCL"
                          : mode}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Cargo Type</Label>
              <Select
                value={shipmentDetails.cargoType}
                onValueChange={(value) =>
                  setShipmentDetails({ cargoType: value as CargoType })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select cargo type" />
                </SelectTrigger>
                <SelectContent>
                  {CARGO_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type === "DG" ? "Dangerous Goods (DG)" : type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Volume & Weight */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="volume">Volume (CBM)</Label>
              <Input
                id="volume"
                type="number"
                min="0"
                step="0.01"
                value={shipmentDetails.volume || ""}
                onChange={(e) =>
                  setShipmentDetails({
                    volume: parseFloat(e.target.value) || 0,
                  })
                }
                placeholder="Enter volume"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="weight">Gross Weight (KG)</Label>
              <Input
                id="weight"
                type="number"
                min="0"
                step="0.1"
                value={shipmentDetails.grossWeight || ""}
                onChange={(e) =>
                  setShipmentDetails({
                    grossWeight: parseFloat(e.target.value) || 0,
                  })
                }
                placeholder="Enter weight"
              />
            </div>
          </div>

          {/* Incoterm */}
          <div className="space-y-2">
            <Label>Incoterm (Incoterms 2020)</Label>
            <Select
              value={shipmentDetails.incoterm}
              onValueChange={(value) =>
                setShipmentDetails({ incoterm: value as Incoterm })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select incoterm" />
              </SelectTrigger>
              <SelectContent>
                {INCOTERMS.map((term) => (
                  <SelectItem key={term} value={term}>
                    {term}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Urgency */}
          <div className="space-y-2">
            <Label>Urgency</Label>
            <RadioGroup
              value={shipmentDetails.urgency}
              onValueChange={(value) =>
                setShipmentDetails({
                  urgency: value as "deadline" | "flexible",
                })
              }
              className="flex flex-col gap-3"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="deadline" id="urgency-deadline" />
                <Label htmlFor="urgency-deadline" className="cursor-pointer">
                  Must arrive by specific date
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="flexible" id="urgency-flexible" />
                <Label htmlFor="urgency-flexible" className="cursor-pointer">
                  No strict deadline
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Deadline Date */}
          {shipmentDetails.urgency === "deadline" && (
            <div className="space-y-2 animate-fade-in">
              <Label htmlFor="deadlineDate">Deadline Date</Label>
              <Input
                id="deadlineDate"
                type="date"
                value={shipmentDetails.deadlineDate}
                onChange={(e) =>
                  setShipmentDetails({ deadlineDate: e.target.value })
                }
              />
            </div>
          )}

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Additional Notes</Label>
            <Textarea
              id="notes"
              value={shipmentDetails.notes}
              onChange={(e) => setShipmentDetails({ notes: e.target.value })}
              placeholder="Any special requirements or additional information..."
              rows={3}
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end pt-4 border-t border-border/50">
            <Button onClick={handleNext} variant="default" size="lg">
              Next: Set Priorities
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
