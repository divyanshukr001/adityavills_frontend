import {
  Car,
  Coffee,
  Gem,
  Headset,
  ShieldCheck,
  Sparkles,
  Sun,
  Trees,
  Utensils,
  Waves,
  Wifi,
} from "lucide-react";

export function FacilityIcon({
  icon,
  className = "h-5 w-5",
}: {
  icon?: string;
  className?: string;
}) {
  switch ((icon || "").toLowerCase()) {
    case "waves":
    case "pool":
      return <Waves className={className} />;
    case "wifi":
      return <Wifi className={className} />;
    case "utensils":
    case "dining":
      return <Utensils className={className} />;
    case "car":
    case "parking":
      return <Car className={className} />;
    case "trees":
    case "garden":
      return <Trees className={className} />;
    case "shield":
    case "security":
      return <ShieldCheck className={className} />;
    case "coffee":
      return <Coffee className={className} />;
    case "sun":
      return <Sun className={className} />;
    case "gem":
    case "diamond":
    case "luxury":
      return <Gem className={className} />;
    case "headset":
    case "support":
      return <Headset className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}
