interface SeverityBadgeProps {
  severity: string;
  className?: string;
}

const severityMap: Record<string, string> = {
  "شديد": "severity-severe",
  "شديدة": "severity-severe",
  "حاد": "severity-severe",
  "متوسط": "severity-moderate",
  "متوسطة": "severity-moderate",
  "خفيف": "severity-mild",
  "خفيفة": "severity-mild",
  "عالي": "severity-severe",
};

export default function SeverityBadge({ severity, className = "" }: SeverityBadgeProps) {
  const colorClass = severityMap[severity] || "severity-moderate";
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${colorClass} ${className}`}>
      {severity}
    </span>
  );
}
