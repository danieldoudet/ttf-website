export interface BookingSettings {
  enabled: boolean; pilot_enabled: boolean; pilot_verified: boolean; migration_reviewed: boolean; location: string; capacity: number; slot_minutes: number;
  stagger_minutes: number; buffer_minutes: number; minimum_notice_hours: number; maximum_days: number;
  change_notice_hours: number; collect_deposits: boolean; reminder_hours: number[]; morning_reminder_time: string; followup_hours: number;
  google_review_url: string; trustpilot_review_url: string;
}
export interface BookingService { id: string; code: string; name: string; price: number; kind: string; duration: number; units: number; attendees: number; published: boolean; staffBookable: boolean }
export interface BookingCatalog { enabled: boolean; location: string; services: BookingService[]; depositBps: number; changeNoticeHours: number; collectDeposits: boolean; maximumDays: number }
export interface CalendarBooking { id: string; startsAt: string; duration: number; status: string; name: string; treatment: string; native: boolean; pending?: boolean }
export interface BookingBlock { id: string; starts_at: string; ends_at: string; label: string }
export interface BookingHours { weekday: number; opens: string; closes: string }
export interface BookingAdminState {
  settings: BookingSettings; hours: BookingHours[]; services: BookingService[]; stripeConfigured: boolean; emailConfigured: boolean;
  nativeBookings: number; importedBookings: number;
  readiness: {futureCount:number;unmigrated:number;missingEmail:number;missingTreatment:number};
  jobs: {id:string;kind:string;status:string;started_at:string;finished_at:string|null;error_summary:string|null}[];
  messages: { id: string; kind: string; status: string; delivery_status?: string | null; due_at: string; sent_at: string | null; failure_summary: string | null; appointment_id: string | null }[];
}
export interface BookingCalendar { role: "owner" | "staff"; today: string; appointments: CalendarBooking[]; blocks: BookingBlock[]; enabled: boolean; staffBookingEnabled: boolean }
export interface ManagedBooking { id: string; name: string; startsAt: string; duration: number; treatment: string; total: number; paid: number; balance: number; status: string; canChange: boolean; changeNoticeHours: number; serviceId: string; addonIds: string[]; location: string }
