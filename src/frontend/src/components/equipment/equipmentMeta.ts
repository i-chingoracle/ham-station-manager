import { EquipmentCategory, EquipmentCondition } from "@/backend";
import {
  Antenna,
  Cable,
  Cog,
  Cpu,
  type LucideIcon,
  Radio,
  SlidersHorizontal,
  Zap,
} from "lucide-react";

/** Ordered category list for selects and grouping. */
export const CATEGORY_ORDER: EquipmentCategory[] = [
  EquipmentCategory.Radio,
  EquipmentCategory.Amplifier,
  EquipmentCategory.Tuner,
  EquipmentCategory.Antenna,
  EquipmentCategory.Feedline,
  EquipmentCategory.Accessory,
  EquipmentCategory.Other,
];

export const CATEGORY_ICON: Record<EquipmentCategory, LucideIcon> = {
  [EquipmentCategory.Radio]: Radio,
  [EquipmentCategory.Amplifier]: Zap,
  [EquipmentCategory.Tuner]: SlidersHorizontal,
  [EquipmentCategory.Antenna]: Antenna,
  [EquipmentCategory.Feedline]: Cable,
  [EquipmentCategory.Accessory]: Cog,
  [EquipmentCategory.Other]: Cpu,
};

export const CATEGORY_LABEL: Record<EquipmentCategory, string> = {
  [EquipmentCategory.Radio]: "Radio",
  [EquipmentCategory.Amplifier]: "Amplifier",
  [EquipmentCategory.Tuner]: "Tuner",
  [EquipmentCategory.Antenna]: "Antenna",
  [EquipmentCategory.Feedline]: "Feed line",
  [EquipmentCategory.Accessory]: "Accessory",
  [EquipmentCategory.Other]: "Other",
};

export const CONDITION_ORDER: EquipmentCondition[] = [
  EquipmentCondition.Excellent,
  EquipmentCondition.Good,
  EquipmentCondition.Fair,
  EquipmentCondition.Poor,
];

/** Condition lamp styling — phosphor green down to a muted warning. */
export const CONDITION_CLASS: Record<EquipmentCondition, string> = {
  [EquipmentCondition.Excellent]: "status-confirmed",
  [EquipmentCondition.Good]: "status-worked",
  [EquipmentCondition.Fair]: "status-credited",
  [EquipmentCondition.Poor]: "status-missing",
};

export const CONDITION_LABEL: Record<EquipmentCondition, string> = {
  [EquipmentCondition.Excellent]: "Excellent",
  [EquipmentCondition.Good]: "Good",
  [EquipmentCondition.Fair]: "Fair",
  [EquipmentCondition.Poor]: "Poor",
};
