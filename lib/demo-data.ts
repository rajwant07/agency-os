import type {
  Client,
  CreativeAsset,
  CreativePerformance,
  DashboardMetrics,
  GhlBooking,
  GhlLead,
  RevenueRule
} from "@/lib/types";
import { calculateDashboardMetrics } from "@/lib/metrics/dashboard";

export const demoClients: Client[] = [
  {
    id: "11111111-1111-1111-1111-111111111111",
    name: "TintLab",
    industry: "Automotive Restyling",
    status: "active",
    ghl_location_id: "abc123",
    timezone: "America/Chicago"
  },
  {
    id: "22222222-2222-2222-2222-222222222222",
    name: "Ceramic Pro Client",
    industry: "Ceramic Coating",
    status: "active",
    ghl_location_id: "xyz789",
    timezone: "America/Chicago"
  },
  {
    id: "33333333-3333-3333-3333-333333333333",
    name: "Detailing Client",
    industry: "Auto Detailing",
    status: "active",
    ghl_location_id: "det555",
    timezone: "America/Chicago"
  }
];

export const demoCreativeAssets: CreativeAsset[] = [
  {
    id: "ca1",
    client_id: demoClients[0].id,
    video_name: "Tesla Heat Pain Point Ad",
    date_assigned: "2026-07-01",
    final_file_url: "#",
    campaign_name: "Summer Tint Push",
    platform: "Meta",
    creative_type: "UGC",
    status: "active"
  },
  {
    id: "ca2",
    client_id: demoClients[0].id,
    video_name: "Nano Ceramic Tint Offer Ad",
    date_assigned: "2026-07-02",
    final_file_url: "#",
    campaign_name: "Nano Offer",
    platform: "Meta",
    creative_type: "Offer",
    status: "active"
  },
  {
    id: "ca3",
    client_id: demoClients[1].id,
    video_name: "Ceramic Coating Gloss Ad",
    date_assigned: "2026-06-28",
    final_file_url: "#",
    campaign_name: "Gloss Campaign",
    platform: "Meta",
    creative_type: "UGC",
    status: "active"
  },
  {
    id: "ca4",
    client_id: demoClients[2].id,
    video_name: "Dirty Interior Detail Ad",
    date_assigned: "2026-06-25",
    final_file_url: "#",
    campaign_name: "Interior Cleanup",
    platform: "Meta",
    creative_type: "Before/After",
    status: "active"
  }
];

export const demoCreativePerformance: CreativePerformance[] = [
  { id: "cp1", client_id: demoClients[0].id, creative_id: "ca1", campaign_name: "Summer Tint Push", date: "2026-07-03", clicks: 42, spend: 130, actions_lead: 5, ctr: 2.4, cpc: 3.1 },
  { id: "cp2", client_id: demoClients[0].id, creative_id: "ca2", campaign_name: "Nano Offer", date: "2026-07-02", clicks: 61, spend: 180, actions_lead: 7, ctr: 2.9, cpc: 2.95 },
  { id: "cp3", client_id: demoClients[1].id, creative_id: "ca3", campaign_name: "Gloss Campaign", date: "2026-07-01", clicks: 38, spend: 150, actions_lead: 4, ctr: 2.1, cpc: 3.95 },
  { id: "cp4", client_id: demoClients[2].id, creative_id: "ca4", campaign_name: "Interior Cleanup", date: "2026-06-29", clicks: 27, spend: 96, actions_lead: 3, ctr: 1.8, cpc: 3.56 }
];

export const demoLeads: GhlLead[] = [
  { id: "gl1", client_id: demoClients[0].id, lead_key: "o-1", ghl_contact_id: "c-1", ghl_opportunity_id: "o-1", lead_name: "Sam Rivera", email: "sam@example.com", phone: null, source: "Meta", campaign_name: "Summer Tint Push", status: "won", tags: ["299 tint"], lead_created_at: "2026-07-02T10:00:00Z" },
  { id: "gl2", client_id: demoClients[0].id, lead_key: "o-2", ghl_contact_id: "c-2", ghl_opportunity_id: "o-2", lead_name: "Mia Chen", email: "mia@example.com", phone: null, source: "Meta", campaign_name: "Nano Offer", status: "won", tags: ["499 ceramic"], lead_created_at: "2026-07-02T12:00:00Z" },
  { id: "gl3", client_id: demoClients[0].id, lead_key: "c-3", ghl_contact_id: "c-3", ghl_opportunity_id: null, lead_name: "Joel Kim", email: "joel@example.com", phone: null, source: "Google", campaign_name: "Nano Offer", status: "open", tags: ["299 tint"], lead_created_at: "2026-07-03T12:30:00Z" },
  { id: "gl4", client_id: demoClients[0].id, lead_key: "o-4", ghl_contact_id: "c-4", ghl_opportunity_id: "o-4", lead_name: "Ana Patel", email: "ana@example.com", phone: null, source: "Meta", campaign_name: "Nano Offer", status: "won", tags: ["tint nano 299"], lead_created_at: "2026-07-03T15:15:00Z" }
];

export const demoBookings: GhlBooking[] = [
  { id: "gb1", client_id: demoClients[0].id, ghl_contact_id: "c-1", ghl_opportunity_id: "o-1", booking_status: "booked", appointment_date: "2026-07-05T16:00:00Z", booked_at: "2026-07-02T10:30:00Z", pipeline_stage: "Booked", tags: ["299 tint"] },
  { id: "gb2", client_id: demoClients[0].id, ghl_contact_id: "c-2", ghl_opportunity_id: "o-2", booking_status: "booked", appointment_date: "2026-07-06T18:00:00Z", booked_at: "2026-07-02T12:15:00Z", pipeline_stage: "Booked", tags: ["499 ceramic"] },
  { id: "gb3", client_id: demoClients[0].id, ghl_contact_id: "c-4", ghl_opportunity_id: "o-4", booking_status: "booked", appointment_date: "2026-07-07T19:00:00Z", booked_at: "2026-07-03T15:30:00Z", pipeline_stage: "Booked", tags: ["tint nano 299"] }
];

export const demoRevenueRules: RevenueRule[] = [
  { id: "rr1", client_id: null, tag_name: "499 ceramic", revenue_value: 499, service_name: "Ceramic Coating", is_active: true },
  { id: "rr2", client_id: null, tag_name: "299 tint", revenue_value: 299, service_name: "Window Tint", is_active: true },
  { id: "rr3", client_id: null, tag_name: "tint nano 299", revenue_value: 299, service_name: "Nano Ceramic Tint", is_active: true },
  { id: "rr4", client_id: null, tag_name: "349 detail", revenue_value: 349, service_name: "Detailing", is_active: true },
  { id: "rr5", client_id: null, tag_name: "75 deposit", revenue_value: 75, service_name: "Deposit", is_active: true }
];

export const demoMetrics: DashboardMetrics = calculateDashboardMetrics(
  demoLeads,
  demoBookings,
  demoCreativePerformance,
  demoRevenueRules
);
