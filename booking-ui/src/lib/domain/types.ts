/**
 * Domain row types. These mirror the Postgres schema in supabase/migrations
 * and are what both Repo back-ends (memory and Supabase) return.
 *
 * Conventions: ids are UUID strings; instants are UTC ISO strings;
 * London calendar dates are "YYYY-MM-DD"; money is integer pence.
 */

export type Id = string;
export type IsoInstant = string;
export type IsoDate = string;
export type Pence = number;

export const LEAD_SOURCES = [
  "instagram",
  "tiktok",
  "whatsapp",
  "website",
  "phone",
  "referral",
  "returning",
  "sms_reactivation",
  "other",
  "unassigned",
] as const;
export type LeadSource = (typeof LEAD_SOURCES)[number];

export const ENQUIRY_STATUSES = [
  "new",
  "contacted",
  "follow_up_required",
  "interested",
  "booked",
  "no_response",
  "not_interested",
  "lost",
] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

/** Statuses where the lead is still being worked. */
export const OPEN_ENQUIRY_STATUSES: readonly EnquiryStatus[] = [
  "new",
  "contacted",
  "follow_up_required",
  "interested",
];

/** Statuses that count as "no progress" for the follow-up chain. */
export const NO_PROGRESS_STATUSES: readonly EnquiryStatus[] = [
  "new",
  "contacted",
  "follow_up_required",
];

/**
 * manual  — a real lead the owner logged
 * booking — auto-created for attribution when a booking arrived with no
 *           prior enquiry (manual or Acuity); excluded from enquiry counts
 *           and conversion so they don't flatter the funnel
 * import  — loaded from a CSV/backfill
 */
export type EnquiryOrigin = "manual" | "booking" | "import";

export const APPOINTMENT_STATUSES = [
  "upcoming",
  "confirmed",
  "attended",
  "completed",
  "cancelled",
  "rescheduled",
  "no_show",
] as const;
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

export type PaymentStatus =
  | "deposit_unpaid"
  | "deposit_paid"
  | "partially_paid"
  | "paid_in_full"
  | "refunded_adjusted";

export type PaymentType = "deposit" | "balance" | "refund";
export type PaymentMethod = "stripe" | "cash" | "other";
export type RecordSource = "manual" | "acuity" | "stripe" | "import";

export type TaskStatus = "open" | "done" | "dismissed";
export type TaskPriority = "low" | "normal" | "high";
export type TaskResolution = "user" | "auto_satisfied" | "auto_inapplicable";
export type TaskOrigin = "rule" | "manual";

export const TASK_KINDS = [
  "lead_follow_up",
  "set_lead_source",
  "pre_appointment_check",
  "chase_deposit",
  "add_second_guest",
  "close_out",
  "collect_balance",
  "request_review",
  "re_engage",
  "topup_reminder",
  "investigate_kpi",
  "unmapped_type",
  "manual",
] as const;
export type TaskKind = (typeof TASK_KINDS)[number];

export type ReviewPlatform = "google" | "trustpilot";

export const JOURNEY_STAGES = [
  "enquired",
  "contacted",
  "interested",
  "booked",
  "attended",
  "paid_in_full",
  "review_requested",
  "closed",
  "topup_due",
  "no_response",
  "not_interested",
  "lost",
  "cancelled",
  "no_show",
] as const;
export type JourneyStage = (typeof JOURNEY_STAGES)[number];

export type ActivityType =
  | "created"
  | "updated"
  | "status_change"
  | "contact_logged"
  | "appointment_booked"
  | "appointment_updated"
  | "appointment_rescheduled"
  | "appointment_cancelled"
  | "payment_recorded"
  | "payment_voided"
  | "attendance_marked"
  | "review_requested"
  | "topup_set"
  | "closed_out"
  | "task_completed"
  | "client_merged"
  | "sync_update"
  | "note";

export type TreatmentKind = "base" | "add_on";

export interface Treatment {
  id: Id;
  code: string;
  name: string;
  price_pence: Pence;
  kind: TreatmentKind;
  is_topup: boolean;
  attendees: 1 | 2;
  duration_min: number;
  active: boolean;
  display_order: number;
}

export interface Client {
  id: Id;
  name: string;
  email: string | null;
  email_normalised: string | null;
  phone: string | null;
  phone_e164: string | null;
  instagram_handle: string | null;
  source: LeadSource;
  journey_stage: JourneyStage;
  is_returning: boolean;
  next_topup_due: IsoDate | null;
  notes: string | null;
  is_placeholder: boolean;
  archived_at: IsoInstant | null;
  is_demo: boolean;
  created_at: IsoInstant;
  updated_at: IsoInstant;
}

export interface Enquiry {
  id: Id;
  client_id: Id;
  enquired_at: IsoInstant;
  source: LeadSource;
  treatment_interest_id: Id | null;
  status: EnquiryStatus;
  first_contacted_at: IsoInstant | null;
  last_contact_at: IsoInstant | null;
  follow_up_count: number;
  converted_at: IsoInstant | null;
  lost_reason: string | null;
  origin: EnquiryOrigin;
  notes: string | null;
  is_demo: boolean;
  created_at: IsoInstant;
  updated_at: IsoInstant;
}

export interface Appointment {
  id: Id;
  acuity_appointment_id: string | null;
  starts_at: IsoInstant;
  duration_min: number;
  status: AppointmentStatus;
  booked_at: IsoInstant;
  /** Snapshot: set at booking, recomputed only while starts_at is in the future. */
  deposit_due_pence: Pence;
  /** Snapshot: set when the appointment is completed. */
  clinician_cost_pence: Pence | null;
  enquiry_id: Id | null;
  closed_at: IsoInstant | null;
  cancelled_at: IsoInstant | null;
  paid_in_full_at: IsoInstant | null;
  items_overridden_at: IsoInstant | null;
  source_of_record: "acuity" | "manual" | "import";
  notes: string | null;
  is_demo: boolean;
  created_at: IsoInstant;
  updated_at: IsoInstant;
}

export interface AppointmentItem {
  id: Id;
  appointment_id: Id;
  treatment_id: Id | null;
  label: string;
  /** Snapshot at booking time. Negative for a discount line. */
  price_pence: Pence;
  quantity: number;
  /** Null = shared by the booking (the base treatment); otherwise that guest's add-on. */
  attendee_id: Id | null;
}

export interface Attendee {
  care_backlog_dismissed_at?: IsoInstant | null;
  id: Id;
  appointment_id: Id;
  client_id: Id;
  is_primary: boolean;
  /** null = not yet marked; false = no-show. */
  attended: boolean | null;
  attendance_marked_at: IsoInstant | null;
  review_platforms: ReviewPlatform[];
  review_requested_at: IsoInstant | null;
  topup_due_on: IsoDate | null;
  topup_not_applicable: boolean;
  closed_at: IsoInstant | null;
  source: RecordSource;
}

export interface Payment {
  id: Id;
  appointment_id: Id;
  /** Always positive; the sign comes from `type`. */
  amount_pence: Pence;
  method: PaymentMethod;
  type: PaymentType;
  received_at: IsoInstant;
  reference: string | null;
  source: RecordSource;
  note: string | null;
  voided_at: IsoInstant | null;
  created_at: IsoInstant;
}

/**
 * Read-only Acuity history used for long-range business reporting.
 * It deliberately excludes names, email addresses and phone numbers so a
 * historical import cannot leak contact details or trigger live workflows.
 */
export interface HistoricalAppointment {
  id: Id;
  acuity_appointment_id: string;
  appointment_date: IsoDate;
  booked_on: IsoDate;
  duration_min: number;
  treatment_name: string;
  booked_value_pence: Pence;
  online_paid_pence: Pence;
  paid_flag: boolean;
  client_fingerprint: string | null;
  label: string | null;
  source_file: string;
  imported_at: IsoInstant;
  updated_at: IsoInstant;
}

export interface Task {
  id: Id;
  title: string;
  notes: string | null;
  kind: TaskKind;
  priority: TaskPriority;
  status: TaskStatus;
  resolution: TaskResolution | null;
  origin: TaskOrigin;
  /** Unique per owner for rule tasks; null for manual tasks. */
  rule_key: string | null;
  rule_due_at: IsoInstant;
  snoozed_until: IsoInstant | null;
  client_id: Id | null;
  enquiry_id: Id | null;
  appointment_id: Id | null;
  attendee_id: Id | null;
  completed_at: IsoInstant | null;
  is_demo: boolean;
  created_at: IsoInstant;
  updated_at: IsoInstant;
}

export interface Activity {
  id: Id;
  type: ActivityType;
  client_id: Id | null;
  enquiry_id: Id | null;
  appointment_id: Id | null;
  /** Non-clinical only. */
  payload: Record<string, unknown>;
  occurred_at: IsoInstant;
}

export interface Settings {
  owner_display_name: string;
  deposit_bps: number;
  clinician_bps: number;
  followup_offsets_hours: number[];
  pre_appt_lead_hours: number;
  review_delay_hours: number;
  balance_delay_hours: number;
  topup_interval_months: number;
  alert_thresholds: Record<string, number>;
}

/** Effective due instant: a snooze overrides the rule's date. */
export function taskDueAt(task: Pick<Task, "rule_due_at" | "snoozed_until">): IsoInstant {
  return task.snoozed_until ?? task.rule_due_at;
}

