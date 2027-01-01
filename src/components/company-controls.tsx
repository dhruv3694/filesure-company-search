import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SlidersHorizontal, MapPin, CircleCheck } from "lucide-react";
import type { Company } from "@/lib/company-data";

export function Choice({
  label,
  value,
  options,
  onChange,
  className = "",
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <Select
      value={value || "all"}
      onValueChange={(value) => onChange(value === "all" ? "" : value)}
    >
      <SelectTrigger aria-label={label} className={`h-10 bg-card shadow-none ${className}`}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
export function Filters({
  companies,
  state,
  status,
  onState,
  onStatus,
}: {
  companies: Company[];
  state: string;
  status: string;
  onState: (value: string) => void;
  onStatus: (value: string) => void;
}) {
  const states = [...new Set(companies.map((company) => company.state).filter(Boolean))].sort();
  const statuses = [...new Set(companies.map((company) => company.status).filter(Boolean))].sort();
  return (
    <div className="filter-controls">
      <span className="filter-caption">
        <SlidersHorizontal size={15} /> Filter by
      </span>
      <div className="filter-choice">
        <MapPin size={15} />
        <Choice
          label="State"
          value={state}
          onChange={onState}
          options={[
            { value: "all", label: "All states" },
            ...states.map((value) => ({ value, label: value })),
          ]}
        />
      </div>
      <div className="filter-choice">
        <CircleCheck size={15} />
        <Choice
          label="Company status"
          value={status}
          onChange={onStatus}
          options={[
            { value: "all", label: "All statuses" },
            ...statuses.map((value) => ({ value, label: value })),
          ]}
        />
      </div>
    </div>
  );
}
