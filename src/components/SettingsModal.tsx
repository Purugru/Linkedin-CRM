import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { X, Download, Upload, AlertTriangle, UserPlus, Trash2, Check } from 'lucide-react';

interface SettingsModalProps {
  onClose: () => void;
  teammates: any[];
  onTeammatesChanged: () => void;
  onDataChanged: () => void;
}

export default function SettingsModal({ onClose, teammates, onTeammatesChanged, onDataChanged }: SettingsModalProps) {
  const [activeTab, setActiveTab] = useState<'data' | 'team'>('data');
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamUsername, setNewTeamUsername] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [restoreFile, setRestoreFile] = useState<File | null>(null);

  const [confirmState, setConfirmState] = useState<{ type: 'wipe' | 'restore' | 'remove_team', payload?: any } | null>(null);

  const generateBackup = async () => {
    setIsLoading(true);
    try {
      const { data: prospects } = await supabase.from('prospects').select('*');
      const { data: assignments } = await supabase.from('prospect_assignments').select('*');
      const { data: logs } = await supabase.from('interaction_logs').select('*');
      
      const backupData = {
        timestamp: new Date().toISOString(),
        prospects: prospects || [],
        prospect_assignments: assignments || [],
        interaction_logs: logs || []
      };

      const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `crm_backup_${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error(e);
      alert("Failed to generate backup.");
    }
    setIsLoading(false);
  };

  const handleConfirmWipe = async () => {
    setConfirmState(null);
    await generateBackup();
    setIsLoading(true);
    try {
      await supabase.from('prospect_assignments').delete().neq('prospect_id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('interaction_logs').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('prospects').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      onDataChanged();
    } catch (e) {
      console.error(e);
    }
    setIsLoading(false);
  };

  const handleConfirmRestore = async () => {
    if (!restoreFile) return;
    setConfirmState(null);
    setIsLoading(true);
    try {
      const text = await restoreFile.text();
      const backupData = JSON.parse(text);
      
      await supabase.from('prospect_assignments').delete().neq('prospect_id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('interaction_logs').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('prospects').delete().neq('id', '00000000-0000-0000-0000-000000000000');

      if (backupData.prospects?.length > 0) await supabase.from('prospects').insert(backupData.prospects);
      if (backupData.prospect_assignments?.length > 0) await supabase.from('prospect_assignments').insert(backupData.prospect_assignments);
      if (backupData.interaction_logs?.length > 0) await supabase.from('interaction_logs').insert(backupData.interaction_logs);

      onDataChanged();
    } catch (e) {
      console.error(e);
      alert("Failed to restore data. Check console for details.");
    }
    setIsLoading(false);
    setRestoreFile(null);
  };

  const handleAddTeammate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamName.trim() || !newTeamUsername.trim()) return;
    setIsLoading(true);
    const { error } = await supabase.from('teammates').insert({
      display_name: newTeamName.trim(),
      username: newTeamUsername.trim().toLowerCase().replace(/\s/g, '_')
    });
    if (error) {
      alert("Error adding teammate: " + error.message);
    } else {
      setNewTeamName('');
      setNewTeamUsername('');
      onTeammatesChanged();
    }
    setIsLoading(false);
  };

  const handleConfirmRemoveTeammate = async (id: string) => {
    setConfirmState(null);
    setIsLoading(true);
    await supabase.from('prospect_assignments').delete().eq('teammate_id', id);
    const { error } = await supabase.from('teammates').delete().eq('id', id);
    if (!error) {
      onTeammatesChanged();
      onDataChanged();
    }
    setIsLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-[#0a0a0a] border border-gray-800 rounded-xl w-full max-w-2xl flex flex-col max-h-[90vh] shadow-2xl">
        
        <div className="flex justify-between items-center p-6 border-b border-gray-800">
          <h2 className="text-xl font-medium text-white">Settings</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex border-b border-gray-800 px-6 pt-4 gap-6 text-sm font-medium">
          <button onClick={() => setActiveTab('data')} className={`pb-3 border-b-2 transition-colors ${activeTab === 'data' ? 'border-indigo-500 text-white' : 'border-transparent text-gray-500 hover:text-gray-300'}`}>Data Management</button>
          <button onClick={() => setActiveTab('team')} className={`pb-3 border-b-2 transition-colors ${activeTab === 'team' ? 'border-indigo-500 text-white' : 'border-transparent text-gray-500 hover:text-gray-300'}`}>Team Management</button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 custom-scrollbar text-gray-300">
          
          {activeTab === 'data' && (
            <div className="space-y-8">
              
              <section>
                <h3 className="text-sm font-semibold text-gray-200 uppercase tracking-wider mb-4 border-b border-gray-800 pb-2">Backup & Export</h3>
                <p className="text-xs text-gray-500 mb-4">Download a complete JSON snapshot of your prospects, assignments, and interaction logs.</p>
                <button disabled={isLoading} onClick={generateBackup} className="bg-[#111] border border-gray-700 hover:bg-gray-800 text-white px-4 py-2 rounded-md text-sm font-semibold transition-colors flex items-center gap-2">
                  <Download className="w-4 h-4" /> Download Full Backup
                </button>
              </section>

              <section>
                <h3 className="text-sm font-semibold text-gray-200 uppercase tracking-wider mb-4 border-b border-gray-800 pb-2">Restore Data</h3>
                <p className="text-xs text-gray-500 mb-4">Upload a JSON backup file to overwrite your current database. This is irreversible.</p>
                <div className="flex items-center gap-3 relative">
                  <input type="file" accept=".json" onChange={e => setRestoreFile(e.target.files?.[0] || null)} className="text-xs text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-[#111] file:text-white hover:file:bg-gray-800" />
                  
                  {confirmState?.type === 'restore' ? (
                    <div className="absolute left-[300px] bg-[#111] border border-gray-700 rounded-lg shadow-xl p-3 z-10 flex items-center gap-4">
                      <span className="text-sm text-rose-400 font-semibold">Overwrite data?</span>
                      <button onClick={() => setConfirmState(null)} className="p-1.5 rounded text-gray-400 hover:bg-gray-800 hover:text-white"><X className="w-4 h-4"/></button>
                      <button onClick={handleConfirmRestore} className="p-1.5 rounded bg-indigo-600 text-white hover:bg-indigo-500"><Check className="w-4 h-4"/></button>
                    </div>
                  ) : (
                    <button disabled={isLoading || !restoreFile} onClick={() => setConfirmState({ type: 'restore' })} className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-4 py-2 rounded-md text-sm font-semibold transition-colors flex items-center gap-2">
                      <Upload className="w-4 h-4" /> Restore
                    </button>
                  )}
                </div>
              </section>

              <section className="bg-rose-950/20 border border-rose-900/50 p-4 rounded-lg mt-8 relative">
                <h3 className="text-sm font-semibold text-rose-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" /> Danger Zone
                </h3>
                <p className="text-xs text-rose-300/80 mb-4">Permanently delete all prospects, assignments, and interaction logs. A backup will be auto-downloaded first.</p>
                
                {confirmState?.type === 'wipe' ? (
                  <div className="bg-[#111] border border-rose-900 rounded-lg shadow-xl p-4 inline-flex items-center gap-5">
                    <span className="text-sm text-rose-400 font-semibold">Wipe everything?</span>
                    <button onClick={() => setConfirmState(null)} className="p-2 rounded text-gray-400 hover:bg-gray-800 hover:text-white"><X className="w-5 h-5"/></button>
                    <button onClick={handleConfirmWipe} className="px-4 py-2 rounded bg-rose-600 text-white hover:bg-rose-500 text-sm font-semibold">Yes, Wipe</button>
                  </div>
                ) : (
                  <button disabled={isLoading} onClick={() => setConfirmState({ type: 'wipe' })} className="bg-rose-600 hover:bg-rose-500 text-white px-4 py-2 rounded-md text-sm font-semibold transition-colors">
                    Wipe All Data
                  </button>
                )}
              </section>

            </div>
          )}

          {activeTab === 'team' && (
            <div className="space-y-8">
              
              <section>
                <h3 className="text-sm font-semibold text-gray-200 uppercase tracking-wider mb-4 border-b border-gray-800 pb-2">Current Teammates</h3>
                <div className="space-y-3">
                  {teammates.map(t => (
                    <div key={t.id} className="flex items-center justify-between bg-[#111] border border-gray-800 p-3 rounded-lg relative">
                      <div>
                        <div className="font-semibold text-gray-200">{t.display_name}</div>
                        <div className="text-xs text-gray-500">@{t.username}</div>
                      </div>
                      
                      {confirmState?.type === 'remove_team' && confirmState.payload === t.id ? (
                        <div className="absolute right-2 bg-[#0a0a0a] border border-gray-700 rounded-lg shadow-xl p-2.5 z-10 flex items-center gap-3">
                          <span className="text-xs text-rose-400 font-semibold mx-1">Remove?</span>
                          <button onClick={() => setConfirmState(null)} className="p-1.5 rounded text-gray-400 hover:bg-gray-800 hover:text-white"><X className="w-4 h-4"/></button>
                          <button onClick={() => handleConfirmRemoveTeammate(t.id)} className="p-1.5 rounded bg-rose-600 text-white hover:bg-rose-500"><Check className="w-4 h-4"/></button>
                        </div>
                      ) : (
                        <button onClick={() => setConfirmState({ type: 'remove_team', payload: t.id })} disabled={isLoading} className="p-2 text-gray-500 hover:text-rose-400 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                  {teammates.length === 0 && <p className="text-xs text-gray-500">No teammates found.</p>}
                </div>
              </section>

              <section>
                <h3 className="text-sm font-semibold text-gray-200 uppercase tracking-wider mb-4 border-b border-gray-800 pb-2">Add New Teammate</h3>
                <form onSubmit={handleAddTeammate} className="flex items-end gap-3">
                  <div className="flex-1">
                    <label className="block text-xs font-semibold text-gray-500 mb-1">Display Name</label>
                    <input type="text" value={newTeamName} onChange={e => setNewTeamName(e.target.value)} placeholder="e.g. Purvesh" className="w-full bg-[#111] border border-gray-800 rounded p-2 text-sm text-gray-200 outline-none focus:border-indigo-500" required />
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs font-semibold text-gray-500 mb-1">Username</label>
                    <input type="text" value={newTeamUsername} onChange={e => setNewTeamUsername(e.target.value)} placeholder="e.g. purvesh" className="w-full bg-[#111] border border-gray-800 rounded p-2 text-sm text-gray-200 outline-none focus:border-indigo-500" required />
                  </div>
                  <button type="submit" disabled={isLoading} className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-md text-sm font-semibold transition-colors flex items-center gap-2 h-[38px]">
                    <UserPlus className="w-4 h-4" /> Add
                  </button>
                </form>
              </section>

            </div>
          )}

        </div>
      </div>
    </div>
  );
}
