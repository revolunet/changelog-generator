"use client";

interface DateRangeSliderProps {
  value: number;
  onChange: (days: number) => void;
  max?: number;
}

export default function DateRangeSlider({
  value,
  onChange,
  max = 180,
}: DateRangeSliderProps) {
  const endDate = new Date();
  const startDate = new Date(Date.now() - value * 24 * 60 * 60 * 1000);

  const formatDate = (date: Date) =>
    date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

  const percentage = ((value - 1) / (max - 1)) * 100;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <span className="text-sm text-slate-400">{formatDate(startDate)}</span>
        <span className="px-3 py-1 bg-blue-950/70 border border-blue-800/50 rounded-full text-blue-300 text-xs font-semibold tracking-wide">
          Last {value} day{value !== 1 ? "s" : ""}
        </span>
        <span className="text-sm text-slate-400">{formatDate(endDate)}</span>
      </div>

      <div className="py-1">
        <input
          type="range"
          min={1}
          max={max}
          value={value}
          onChange={(e) => onChange(parseInt(e.target.value))}
          className="w-full"
          style={{
            background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${percentage}%, #1e293b ${percentage}%, #1e293b 100%)`,
          }}
        />
      </div>

      <div className="flex justify-between text-xs text-slate-600">
        <span>1 day</span>
        <span>30 days</span>
        <span>90 days</span>
        <span>{max} days</span>
      </div>
    </div>
  );
}
