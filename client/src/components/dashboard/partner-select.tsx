import { useState, useRef, useEffect } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { logisticsPartners } from "@shared/schema";

interface PartnerSelectProps {
  selectedPartners: string[];
  onSelectionChange: (partners: string[]) => void;
}

export function PartnerSelect({ selectedPartners, onSelectionChange }: PartnerSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredPartners = logisticsPartners.filter((partner) =>
    partner.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const togglePartner = (partnerId: string) => {
    if (selectedPartners.includes(partnerId)) {
      onSelectionChange(selectedPartners.filter((id) => id !== partnerId));
    } else {
      onSelectionChange([...selectedPartners, partnerId]);
    }
  };

  const selectAll = () => {
    onSelectionChange(logisticsPartners.map((p) => p.id));
  };

  const clearAll = () => {
    onSelectionChange([]);
  };

  const getSelectedLabel = () => {
    if (selectedPartners.length === 0) return "All Partners";
    if (selectedPartners.length === logisticsPartners.length) return "All Partners";
    if (selectedPartners.length === 1) {
      const partner = logisticsPartners.find((p) => p.id === selectedPartners[0]);
      return partner?.name || "1 Partner";
    }
    return `${selectedPartners.length} Partners`;
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <Button
        variant="outline"
        onClick={() => setIsOpen(!isOpen)}
        className="min-w-[200px] justify-between gap-2"
        data-testid="button-partner-select"
      >
        <span className="flex items-center gap-2">
          <span className="truncate">{getSelectedLabel()}</span>
          {selectedPartners.length > 0 && selectedPartners.length < logisticsPartners.length && (
            <Badge variant="secondary" className="text-xs">
              {selectedPartners.length}
            </Badge>
          )}
        </span>
        <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </Button>

      {isOpen && (
        <div className="absolute left-0 top-full z-50 mt-2 w-72 rounded-lg border bg-popover p-3 shadow-lg" data-testid="dropdown-partner-list">
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search partners..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
              data-testid="input-partner-search"
            />
          </div>

          <div className="mb-3 flex items-center justify-between border-b pb-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={selectAll}
              className="h-8 text-xs"
              data-testid="button-select-all"
            >
              Select All
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={clearAll}
              className="h-8 text-xs"
              data-testid="button-clear-all"
            >
              Clear All
            </Button>
          </div>

          <div className="max-h-64 space-y-1 overflow-y-auto">
            {filteredPartners.map((partner) => {
              const isSelected = selectedPartners.includes(partner.id);
              return (
                <div
                  key={partner.id}
                  className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 hover-elevate active-elevate-2"
                  onClick={() => togglePartner(partner.id)}
                  data-testid={`partner-option-${partner.id}`}
                >
                  <Checkbox
                    checked={isSelected}
                    className="pointer-events-none"
                  />
                  <div
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: partner.color }}
                  />
                  <span className="flex-1 text-sm">{partner.name}</span>
                  {isSelected && (
                    <Check className="h-4 w-4 text-primary" />
                  )}
                </div>
              );
            })}
            {filteredPartners.length === 0 && (
              <div className="py-4 text-center text-sm text-muted-foreground">
                No partners found
              </div>
            )}
          </div>

          <div className="mt-3 border-t pt-3">
            <Button
              className="w-full"
              onClick={() => setIsOpen(false)}
              data-testid="button-apply-partners"
            >
              Apply Filter
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
