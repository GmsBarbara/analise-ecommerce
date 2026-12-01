export type Kpis = {
  orders: number;
  revenue: number;
  average_ticket: number;
  average_delivery_days: number;
  average_promised_days: number;
  late_rate: number;
  days_before_promise: number;
  average_review: number;
  freight_share: number;
  first_purchase: string;
  last_purchase: string;
};

export type Month = {
  month: string;
  orders: number;
  revenue: number;
  average_delivery_days: number;
  late_rate: number;
  average_review: number;
};

export type State = {
  state: string;
  name: string;
  orders: number;
  median_delivery_days: number;
  average_delivery_days: number;
  late_rate: number;
  average_review: number;
  freight_ratio: number;
};

export type LatenessBucket = { bucket: number; label: string; orders: number; average_review: number; low_review_rate: number };

export type Stage = {
  group_name: "late" | "on_time";
  orders: number;
  approval_days: number;
  seller_days: number;
  carrier_days: number;
  total_days: number;
};

export type Category = { name: string; category: string; orders: number; revenue: number; average_review: number; late_rate: number };

export type RhythmCell = { weekday: number; hour: number; orders: number };

export type Report = {
  generatedAt: string;
  source: { name: string; license: string; url: string };
  kpis: Kpis;
  monthly: Month[];
  states: State[];
  lateness: LatenessBucket[];
  stages: Stage[];
  categories: Category[];
  weeklyRhythm: RhythmCell[];
};
