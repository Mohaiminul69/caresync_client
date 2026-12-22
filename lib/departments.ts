import {
  Baby,
  Bone,
  Brain,
  Droplet,
  HeartPulse,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";

/** Display styling per department slug. Names and counts come from the API. */
const meta: Record<string, { tint: string; icon: LucideIcon }> = {
  cardiology: { tint: "#FDE7D8", icon: HeartPulse },
  neurology: { tint: "#E4E9FB", icon: Brain },
  pediatrics: { tint: "#DDF1EE", icon: Baby },
  dermatology: { tint: "#F7E3EE", icon: Droplet },
  orthopedics: { tint: "#FBF0D4", icon: Bone },
  "general-medicine": { tint: "#E5EEF2", icon: Stethoscope },
};

export function departmentMeta(slug: string) {
  return meta[slug] ?? { tint: "#E5EEF2", icon: Stethoscope };
}
