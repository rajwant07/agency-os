export type AppRole =
  | "owner"
  | "admin"
  | "viewer"
  | "account_manager"
  | "client_owner"
  | "client_marketing_manager"
  | "editor"
  | "client_billing";

export type DateRangePreset =
  | "today"
  | "yesterday"
  | "this_week"
  | "last_week"
  | "this_month"
  | "last_month"
  | "this_quarter"
  | "last_quarter"
  | "this_year"
  | "custom_range";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: AppRole;
  client_id?: string | null;
  avatar_url?: string | null;
}

export interface Client {
  id: string;
  name: string;
  industry?: string | null;
  status?: string;
  ghl_location_id: string | null;
  timezone?: string;
  health_status?: string | null;
  assigned_account_manager?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface CreativeAsset {
  id: string;
  client_id: string;
  video_name: string;
  date_assigned: string | null;
  final_file_url: string | null;
  campaign_name: string | null;
  platform: string | null;
  creative_type: string | null;
  status: string;
}

export interface CreativePerformance {
  id: string;
  client_id: string;
  creative_id: string | null;
  campaign_name: string | null;
  date: string;
  clicks: number;
  spend: number;
  actions_lead: number;
  ctr: number;
  cpc: number;
}

export interface AdsFDataRow {
  id: number;
  video_name: string | null;
  assigned_to: string | null;
  client_name: string | null;
  date_assigned: string | null;
  final_file: string | null;
  priority: string | null;
  raw_files: string | null;
  status: string | null;
  upload_status: string | null;
  notes: string | null;
  ad_live_date: string | null;
  ad_campaign: string | null;
  ad_clicks: number | null;
  ad_spend: number | null;
  ad_actions_lead: number | null;
  ad_account_name: string | null;
  ad_ctr: number | null;
  ad_cpc: number | null;
}

export interface GhlFDataRow {
  id?: string;
  client_name: string;
  total_leads: number;
  total_bookings: number;
  conversion_rate: number;
  estimated_revenue?: number;
  snapshot_date?: string;
  source_location_id?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface ClientPerformanceSummary {
  clientId?: string;
  clientName: string;
  spend: number;
  clicks: number;
  leads: number;
  bookings: number;
  conversionRate: number;
  averageCtr: number;
  averageCpc: number;
  costPerLead: number;
  estimatedRevenue: number;
  healthScore: number;
  healthStatus: string;
  finalFile: string | null;
  campaign: string | null;
}

export interface GhlLead {
  id: string;
  client_id: string;
  lead_key: string;
  ghl_contact_id: string;
  ghl_opportunity_id: string | null;
  lead_name: string | null;
  email: string | null;
  phone: string | null;
  source: string | null;
  campaign_name: string | null;
  status: string | null;
  tags: string[];
  lead_created_at: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface GhlBooking {
  id: string;
  client_id: string;
  ghl_contact_id: string;
  ghl_opportunity_id: string;
  booking_status: string;
  appointment_date: string | null;
  booked_at: string | null;
  pipeline_stage: string | null;
  tags: string[];
  created_at?: string;
}

export interface ClientGhlIntegration {
  id: string;
  client_id: string;
  ghl_location_id: string;
  ghl_token_encrypted: string;
  token_hint?: string | null;
  is_active: boolean;
  last_verified_at?: string | null;
  notes?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface RevenueRule {
  id: string;
  client_id: string | null;
  tag_name: string;
  revenue_value: number;
  service_name: string | null;
  is_active: boolean;
}

export interface DashboardMetrics {
  totalLeads: number;
  totalBookings: number;
  conversionRate: number;
  totalSpend: number;
  totalClicks: number;
  averageCtr: number;
  averageCpc: number;
  estimatedRevenue: number;
  missingRevenueRuleCount: number;
}

export interface DateRangeResult {
  startDate: Date;
  endDate: Date;
  label: string;
}

export interface SyncLogInput {
  client_id: string | null;
  source: string;
  status: string;
  message: string;
  metadata?: Record<string, unknown>;
}
