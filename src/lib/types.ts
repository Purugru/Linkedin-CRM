export interface Prospect {
  id: string;
  name: string;
  linkedin_url: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  status: 'Prospect' | 'Warming' | 'Active' | 'Pivot' | 'Nurture' | 'Failed';
  current_notes: string;
  prospect_assignments?: any[];
  last_interacted?: string;
}

export interface InteractionLog {
  id: string;
  prospect_id: string;
  teammate_id: string;
  log_entry: string;
  created_at: string;
  teammates?: {
    display_name: string;
  };
}
