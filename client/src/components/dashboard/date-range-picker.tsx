import { useState, useRef, useEffect } from "react";
import { CalendarIcon, ChevronDown } from "lucide-react";
import { format, subDays, startOfDay, endOfDay, startOfMonth, subMonths } from "date-fns";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import type { DateRange } from "@shared/schema";

interface DateRangePickerProps {
  dateRange: DateRange;
  onDateRangeChange: (range: DateRange) => void;
}

const presets = [
  {
    label: "Today",
    getValue: () => ({
      from: startOfDay(new Date()),
      to: endOfDay(new Date()),
    }),
  },
  {
    label: "Last 7 Days",
    getValue: () => ({
      from: startOfDay(subDays(new Date(), 7)),
      to: endOfDay(new Date()),
    }),
  },
  {
    label: "Last 30 Days",
    getValue: () => ({
      from: startOfDay(subDays(new Date(), 30)),
      to: endOfDay(new Date()),
    }),
  },
  {
    label: "Last 90 Days",
    getValue: () => ({
      from: startOfDay(subDays(new Date(), 90)),
      to: endOfDay(new Date()),
    }),
  },
  {
    label: "This Month",
    getValue: () => ({
      from: startOfMonth(new Date()),
      to: endOfDay(new Date()),
    }),
  },
  {
    label: "Last Month",
    getValue: () => ({
      from: startOfMonth(subMonths(new Date(), 1)),
      to: endOfDay(subDays(startOfMonth(new Date()), 1)),
    }),
  },
];

export function DateRangePicker({ dateRange, onDateRangeChange }: DateRangePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [tempRange, setTempRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: dateRange.from,
    to: dateRange.to,
  });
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

  useEffect(() => {
    setTempRange({ from: dateRange.from, to: dateRange.to });
  }, [dateRange]);

  const applyRange = () => {
    if (tempRange.from && tempRange.to) {
      onDateRangeChange({ from: tempRange.from, to: tempRange.to });
      setIsOpen(false);
    }
  };

  const applyPreset = (preset: (typeof presets)[0]) => {
    const range = preset.getValue();
    onDateRangeChange(range);
    setTempRange(range);
    setIsOpen(false);
  };

  const formatDateRange = () => {
    return `${format(dateRange.from, "MMM d, yyyy")} - ${format(dateRange.to, "MMM d, yyyy")}`;
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <Button
        variant="outline"
        onClick={() => setIsOpen(!isOpen)}
        className="min-w-[240px] justify-between gap-2"
        data-testid="button-date-range"
      >
        <span className="flex items-center gap-2">
          <CalendarIcon className="h-4 w-4" />
          <span>{formatDateRange()}</span>
        </span>
        <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </Button>

      {isOpen && (
        <div className="absolute right-0 top-full z-50 mt-2 rounded-lg border bg-popover p-4 shadow-lg" data-testid="dropdown-date-range">
          <div className="flex gap-4">
            <div className="border-r pr-4">
              <div className="mb-3 text-sm font-medium">Quick Select</div>
              <div className="flex flex-col gap-1">
                {presets.map((preset) => (
                  <Button
                    key={preset.label}
                    variant="ghost"
                    size="sm"
                    className="justify-start text-sm"
                    onClick={() => applyPreset(preset)}
                    data-testid={`preset-${preset.label.toLowerCase().replace(/\s+/g, "-")}`}
                  >
                    {preset.label}
                  </Button>
                ))}
              </div>
            </div>
            <div>
              <div className="mb-3 text-sm font-medium">Custom Range</div>
              <Calendar
                mode="range"
                selected={{ from: tempRange.from, to: tempRange.to }}
                onSelect={(range) => {
                  setTempRange({ from: range?.from, to: range?.to });
                }}
                numberOfMonths={2}
                disabled={{ after: new Date() }}
                data-testid="calendar-range"
              />
              <div className="mt-4 flex justify-end gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsOpen(false)}
                  data-testid="button-cancel-date"
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={applyRange}
                  disabled={!tempRange.from || !tempRange.to}
                  data-testid="button-apply-date"
                >
                  Apply
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
