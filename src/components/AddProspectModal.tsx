import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { X } from 'lucide-react';

interface AddProspectModalProps {
  onClose: () => void;
  onAdded: () => void;
}

export default function AddProspectModal({ onClose, onAdded }: AddProspectModalProps) {
  const [name, setName] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [status, setStatus] = useState('Warming');
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setIsSaving(true);
    
    try {
      const { data, error } = await supabase.from('prospects').insert({
        name,
        linkedin_url: linkedinUrl,
        priority,
        status,
        current_notes: notes,
      }).select();

      if (error) throw error;
      
      onAdded();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to add prospect');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="bg-gray-900 border border-gray-800 rounded-2xl shadow-2xl relative w-full max-w-lg overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-gray-800 bg-gray-900/50">
          <h2 className="text-xl font-bold text-white">Add New Prospect</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-800 rounded-xl transition-colors">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>
        
        <form onSubmit={handleSave} className="p-6 space-y-4">
          {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg text-sm">{error}</div>}
          
          <div>
            <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-wider">Full Name *</label>
            <input 
              required
              type="text" 
              value={name} onChange={e => setName(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 outline-none"
              placeholder="e.g. John Doe"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-wider">LinkedIn URL *</label>
            <input 
              required
              type="url" 
              value={linkedinUrl} onChange={e => setLinkedinUrl(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 outline-none"
              placeholder="https://linkedin.com/in/..."
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-wider">Priority</label>
              <select 
                value={priority} onChange={e => setPriority(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                <option value="HIGH">HIGH</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="LOW">LOW</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-wider">Status</label>
              <select 
                value={status} onChange={e => setStatus(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                <option value="Prospect">Prospect</option>
                <option value="Warming">Warming</option>
                <option value="Active">Active</option>
                <option value="Pivot">Pivot</option>
                <option value="Nurture">Nurture</option>
                <option value="Failed">Failed</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-wider">Initial Notes</label>
            <textarea 
              value={notes} onChange={e => setNotes(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 outline-none h-24 resize-none"
              placeholder="Why are they a prospect?"
            />
          </div>

          <div className="pt-4 mt-4 border-t border-gray-800 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="px-5 py-2.5 text-sm font-semibold text-gray-400 hover:text-white transition-colors">
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={isSaving}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-6 py-2.5 rounded-lg text-sm font-semibold transition-colors shadow-lg shadow-indigo-500/20"
            >
              {isSaving ? 'Saving...' : 'Add Prospect'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
