import { useState, useEffect } from 'react';
import { Prospect, InteractionLog } from '@/lib/types';
import { X, Link, Calendar, Send, Edit2, ArrowRightToLine } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface ProfileDrawerProps {
  prospect: Prospect | null;
  onClose: () => void;
  onProspectUpdated: () => void;
  teammates: any[];
}

export default function ProfileDrawer({ prospect, onClose, onProspectUpdated, teammates }: ProfileDrawerProps) {
  const [priority, setPriority] = useState<Prospect['priority']>('LOW');
  const [status, setStatus] = useState<Prospect['status']>('Warming');
  const [currentNotes, setCurrentNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [logs, setLogs] = useState<InteractionLog[]>([]);
  const [newLogEntry, setNewLogEntry] = useState('');
  
  const [isEditMode, setIsEditMode] = useState(false);
  const [editName, setEditName] = useState('');
  const [editUrl, setEditUrl] = useState('');

  useEffect(() => {
    if (prospect) {
      setPriority(prospect.priority);
      setStatus(prospect.status);
      setCurrentNotes(prospect.current_notes || '');
      setEditName(prospect.name);
      setEditUrl(prospect.linkedin_url);
      fetchLogs(prospect.id);
      setIsEditMode(false);
    }
  }, [prospect]);

  async function fetchLogs(prospectId: string) {
    const { data } = await supabase
      .from('interaction_logs')
      .select('*, teammates(display_name)')
      .eq('prospect_id', prospectId)
      .order('created_at', { ascending: false });
    if (data) {
      setLogs(data as InteractionLog[]);
    }
  }

  if (!prospect) return null;

  async function handleSave() {
    setIsSaving(true);
    const updates: any = { 
      priority, 
      status, 
      current_notes: currentNotes,
      last_interacted: new Date().toISOString()
    };
    
    if (isEditMode) {
      updates.name = editName;
      updates.linkedin_url = editUrl;
      setIsEditMode(false);
    }

    await supabase.from('prospects').update(updates).eq('id', prospect!.id);

    if (newLogEntry.trim() !== '') {
      const assignedId = prospect?.prospect_assignments?.[0]?.teammate_id || teammates?.[0]?.id || null;
      if (assignedId) {
        await supabase.from('interaction_logs').insert({
          prospect_id: prospect!.id,
          teammate_id: assignedId,
          log_entry: newLogEntry.trim()
        });
      }
      setNewLogEntry('');
    }

    setIsSaving(false);
    onProspectUpdated();
    fetchLogs(prospect!.id);
  }

  return (
    <div className="w-[450px] shrink-0 border-l border-gray-800 bg-[#0a0a0a] flex flex-col h-full animate-in slide-in-from-right-10 duration-300">
      
      {/* Header */}
      <div className="p-5 border-b border-gray-800 bg-[#0f0f0f] sticky top-0 z-10">
        <div className="flex justify-between items-start mb-4">
          <button onClick={onClose} className="p-1.5 bg-[#151515] border border-gray-800 hover:bg-gray-800 rounded-md text-gray-400 hover:text-white transition-colors flex items-center gap-2 text-xs font-medium mr-4">
            <ArrowRightToLine className="w-4 h-4" /> Hide
          </button>
          
          <div className="flex-1">
            {isEditMode ? (
              <div className="space-y-3">
                <input 
                  type="text" 
                  value={editName} 
                  onChange={e => setEditName(e.target.value)} 
                  className="w-full bg-[#111] border border-gray-800 rounded p-2 text-gray-200 font-medium text-lg outline-none focus:border-gray-600"
                />
                <input 
                  type="text" 
                  value={editUrl} 
                  onChange={e => setEditUrl(e.target.value)} 
                  className="w-full bg-[#111] border border-gray-800 rounded p-2 text-indigo-400 text-sm outline-none focus:border-gray-600"
                />
                <div className="flex justify-end gap-3 mt-3">
                  <button onClick={() => { setIsEditMode(false); setEditName(prospect.name); setEditUrl(prospect.linkedin_url); }} className="p-2 rounded text-gray-400 hover:bg-gray-800 hover:text-white transition-colors" title="Cancel">
                    <X className="w-5 h-5"/>
                  </button>
                  <button onClick={handleSave} className="p-2 rounded bg-indigo-600 text-white hover:bg-indigo-500 transition-colors" title="Confirm and Save">
                    <Check className="w-5 h-5"/>
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-end">
                <h2 className="text-lg font-medium text-gray-200 mb-1 flex items-center gap-2 text-right">
                  <button onClick={() => setIsEditMode(true)} className="p-1 text-gray-600 hover:text-gray-300 transition-colors" title="Edit Profile Details">
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  {prospect.name}
                </h2>
                <a href={prospect.linkedin_url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 transition-colors">
                  LinkedIn <Link className="w-3 h-3" />
                </a>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-4">
          <div>
            <label className="block text-[10px] font-semibold text-gray-500 mb-1 uppercase tracking-wider">Priority</label>
            <select 
              value={priority} 
              onChange={(e) => setPriority(e.target.value as Prospect['priority'])}
              className="w-full bg-transparent border border-gray-800 text-gray-300 text-xs rounded p-2 outline-none transition-all hover:bg-gray-900"
            >
              <option value="HIGH">High Priority</option>
              <option value="MEDIUM">Medium Priority</option>
              <option value="LOW">Low Priority</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-semibold text-gray-500 mb-1 uppercase tracking-wider">Status</label>
            <select 
              value={status} 
              onChange={(e) => setStatus(e.target.value as Prospect['status'])}
              className="w-full bg-transparent border border-gray-800 text-gray-300 text-xs rounded p-2 outline-none transition-all hover:bg-gray-900"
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
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-5 space-y-6 custom-scrollbar bg-[#050505]">
        
        <section>
          <label className="block text-[10px] font-semibold text-gray-500 mb-2 uppercase tracking-wider">Strategy Notes</label>
          <textarea
            value={currentNotes}
            onChange={(e) => setCurrentNotes(e.target.value)}
            placeholder="Key insights, pain points..."
            className="w-full h-28 bg-[#111] border border-gray-800 rounded-md p-3 text-xs text-gray-300 placeholder-gray-600 outline-none transition-all resize-none focus:border-gray-600"
          />
        </section>

        <section>
          <label className="block text-[10px] font-semibold text-gray-500 mb-3 uppercase tracking-wider flex items-center justify-between">
            <span>Timeline</span>
            <span className="text-gray-600">{logs.length}</span>
          </label>
          
          <div className="relative mb-5 border border-gray-800 rounded-md overflow-hidden bg-[#111] focus-within:border-gray-600 transition-colors">
            <input
              type="text"
              value={newLogEntry}
              onChange={(e) => setNewLogEntry(e.target.value)}
              placeholder="Log interaction..."
              className="w-full bg-transparent text-xs text-gray-200 pl-3 pr-10 py-2.5 outline-none placeholder-gray-600"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSave();
              }}
            />
            <button 
              onClick={handleSave}
              className="absolute right-1 top-1 p-1.5 text-gray-400 hover:text-white transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {logs.map((log) => (
              <div key={log.id} className="bg-[#111] border border-gray-800 p-3 rounded-md">
                <p className="text-xs text-gray-300 leading-relaxed mb-2">{log.log_entry}</p>
                <div className="flex items-center justify-between text-[10px] text-gray-600 font-medium">
                  <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(log.created_at).toLocaleDateString()}</span>
                  <span>by {log.teammates?.display_name || 'System'}</span>
                </div>
              </div>
            ))}
            {logs.length === 0 && (
              <div className="text-center py-6 text-gray-600 bg-[#0a0a0a] border border-gray-800 border-dashed rounded-md">
                <p className="text-xs">No interactions yet.</p>
              </div>
            )}
          </div>
        </section>

      </div>

      {/* Footer */}
      <div className="p-5 border-t border-gray-800 bg-[#0f0f0f]">
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="w-full bg-gray-200 hover:bg-white disabled:opacity-50 text-gray-900 font-semibold py-2.5 px-4 rounded-md transition-colors flex items-center justify-center gap-2 text-sm"
        >
          {isSaving ? 'Saving...' : 'Save Profile'}
        </button>
      </div>
    </div>
  );
}
