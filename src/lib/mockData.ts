export interface Prospect {
  id: string;
  name: string;
  linkedin_url: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  status: 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'CLOSED';
  notes: string;
}

export const mockProspects: Prospect[] = [
  { id: '1', name: 'Alice Smith', linkedin_url: 'https://linkedin.com/in/alicesmith', priority: 'HIGH', status: 'NEW', notes: 'Interested in AI tools for her marketing team.' },
  { id: '2', name: 'Bob Johnson', linkedin_url: 'https://linkedin.com/in/bobjohnson', priority: 'MEDIUM', status: 'CONTACTED', notes: 'Needs follow up next week.' },
  { id: '3', name: 'Charlie Davis', linkedin_url: 'https://linkedin.com/in/charliedavis', priority: 'LOW', status: 'QUALIFIED', notes: 'Has budget constraints but likes the demo.' },
  { id: '4', name: 'Diana Prince', linkedin_url: 'https://linkedin.com/in/dianaprince', priority: 'HIGH', status: 'CONTACTED', notes: 'Strong lead for enterprise plan.' },
  { id: '5', name: 'Evan Wright', linkedin_url: 'https://linkedin.com/in/evanwright', priority: 'MEDIUM', status: 'NEW', notes: '' },
  { id: '6', name: 'Fiona Gallagher', linkedin_url: 'https://linkedin.com/in/fionagallagher', priority: 'HIGH', status: 'QUALIFIED', notes: 'Ready to close by end of Q3.' },
];
