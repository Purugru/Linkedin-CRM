import { useState } from 'react';
import { Prospect } from '@/lib/types';
import { Link, ChevronRight, ChevronLeft, Edit2, Check, X, MoreHorizontal, Trash2, Zap } from 'lucide-react';

interface ListViewProps {
  prospects: Prospect[];
  teammates: any[];
  onSelectProspect: (id: string | null) => void;
  onUpdateProspect: (id: string, updates: any) => void;
  onDeleteProspect: (id: string) => void;
  selectedProspectId: string | null;
  isDrawerOpen: boolean;
}

export default function ListView({ prospects, teammates, onSelectProspect, onUpdateProspect, onDeleteProspect, selectedProspectId, isDrawerOpen }: ListViewProps) {
  
  const [editingField, setEditingField] = useState<{ id: string, field: 'name' | 'linkedin_url', value: string } | null>(null);
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  if (prospects.length === 0) {
    return (
      <div className="w-full py-10 flex flex-col items-center justify-center text-gray-500">
        <p className="text-sm">No prospects found.</p>
      </div>
    );
  }

  const getPriorityStyles = (priority: string, isSelected: boolean) => {
    switch(priority) {
      case 'HIGH': return { 
        rowBg: isSelected ? 'bg-rose-500/10' : 'bg-rose-950/20 hover:bg-rose-900/20', 
        border: 'border-rose-500/50', 
        selectBg: 'bg-rose-950/40 text-rose-300 border-rose-900/50' 
      };
      case 'MEDIUM': return { 
        rowBg: isSelected ? 'bg-amber-500/10' : 'bg-amber-950/20 hover:bg-amber-900/20', 
        border: 'border-amber-500/50', 
        selectBg: 'bg-amber-950/40 text-amber-300 border-amber-900/50' 
      };
      case 'LOW': return { 
        rowBg: isSelected ? 'bg-emerald-500/10' : 'bg-emerald-950/20 hover:bg-emerald-900/20', 
        border: 'border-emerald-500/50', 
        selectBg: 'bg-emerald-950/40 text-emerald-300 border-emerald-900/50' 
      };
      default: return { 
        rowBg: isSelected ? 'bg-gray-800' : 'bg-transparent hover:bg-[#151515]', 
        border: 'border-transparent', 
        selectBg: 'bg-transparent text-gray-400' 
      };
    }
  };

  const getStatusStyles = (status: string) => {
    switch(status) {
      case 'Prospect': return 'bg-zinc-900/60 text-zinc-400 border-zinc-800';
      case 'Warming': return 'bg-sky-950/40 text-sky-400 border-sky-900/50';
      case 'Active': return 'bg-emerald-950/40 text-emerald-400 border-emerald-900/50';
      case 'Pivot': return 'bg-indigo-950/40 text-indigo-400 border-indigo-900/50';
      case 'Nurture': return 'bg-fuchsia-950/40 text-fuchsia-400 border-fuchsia-900/50';
      case 'Failed': return 'bg-slate-950/40 text-slate-400 border-slate-900/50';
      default: return 'bg-transparent text-gray-300 border-transparent hover:border-gray-700';
    }
  };

  const getAssigneeStyles = (teammateId: string) => {
    if (teammateId === 'unassigned') return 'bg-transparent text-gray-500 border-transparent hover:border-gray-700';
    const index = teammates.findIndex(t => t.id === teammateId);
    const colors = [
      'bg-blue-950/40 text-blue-400 border-blue-900/50',
      'bg-violet-950/40 text-violet-400 border-violet-900/50',
      'bg-cyan-950/40 text-cyan-400 border-cyan-900/50',
      'bg-teal-950/40 text-teal-400 border-teal-900/50',
      'bg-indigo-950/40 text-indigo-400 border-indigo-900/50',
    ];
    return colors[index % colors.length] || colors[0];
  };

  const timeAgo = (dateString: string | null | undefined) => {
    if (!dateString) return 'Never';
    const diff = Date.now() - new Date(dateString).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days}d ago`;
    return new Date(dateString).toLocaleDateString();
  };

  const handleConfirmEdit = () => {
    if (editingField) {
      onUpdateProspect(editingField.id, { [editingField.field]: editingField.value });
      setEditingField(null);
    }
  };

  return (
    <div className="w-full flex flex-col overflow-hidden bg-[#0a0a0a] rounded-lg border border-gray-800">
      <div className="w-full overflow-y-auto overflow-x-auto custom-scrollbar min-h-0">
        <table className="w-full text-left border-collapse text-sm text-gray-300 min-w-[600px]">
          <thead className="bg-[#111] border-b border-gray-800 text-gray-400 sticky top-0 z-20 shadow-sm">
            <tr>
              <th className="font-medium p-4 py-3 w-[25%]">Name</th>
              {!isDrawerOpen && <th className="font-medium p-4 py-3 w-[15%]">Link</th>}
              {!isDrawerOpen && <th className="font-medium p-4 py-3 w-[10%]">Priority</th>}
              {!isDrawerOpen && <th className="font-medium p-4 py-3 w-[15%]">Last Interacted</th>}
              <th className="font-medium p-4 py-3 w-[15%]">Status</th>
              <th className="font-medium p-4 py-3 w-[15%]">Assignee</th>
              <th className="font-medium p-4 py-3 w-16 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800/50">
            {prospects.map(prospect => {
              const isSelected = selectedProspectId === prospect.id;
              const pStyles = getPriorityStyles(prospect.priority, isSelected);

              return (
                <tr 
                  key={prospect.id}
                  className={`transition-colors group ${pStyles.rowBg}`}
                  onMouseLeave={() => { setMenuOpenId(null); setDeleteConfirmId(null); }}
                >
                  {/* NAME COLUMN */}
                  <td className="p-4 py-3 relative border-l-2" style={{ borderLeftColor: isSelected ? '#6366f1' : 'transparent' }}>
                    <div className="absolute left-0 top-0 bottom-0 w-1" style={{ backgroundColor: pStyles.border, opacity: 0.5 }} />
                    <div className="pl-2 relative">
                      <div className="flex items-center gap-2 group/edit">
                        <span className="font-semibold text-gray-200">{prospect.name}</span>
                        <button onClick={() => setEditingField({ id: prospect.id, field: 'name', value: prospect.name })} className="opacity-0 group-hover/edit:opacity-100 text-gray-500 hover:text-white transition-opacity">
                          <Edit2 className="w-3 h-3" />
                        </button>
                      </div>
                      
                      {/* Name Edit Popover */}
                      {editingField?.id === prospect.id && editingField.field === 'name' && (
                        <div className="absolute left-0 top-full mt-2 bg-[#111] border border-gray-700 rounded-lg shadow-2xl p-4 z-30 w-72">
                          <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Old: {prospect.name}</p>
                          <input
                            autoFocus
                            value={editingField.value}
                            onChange={e => setEditingField({ ...editingField, value: e.target.value })}
                            onKeyDown={e => e.key === 'Enter' && handleConfirmEdit()}
                            className="bg-[#1a1a1a] border border-gray-600 rounded px-3 py-2 text-white w-full outline-none focus:border-indigo-500 mb-3 text-base"
                          />
                          <div className="flex justify-end gap-3">
                            <button onClick={() => setEditingField(null)} className="p-1.5 rounded text-gray-400 hover:bg-gray-800 hover:text-white"><X className="w-5 h-5"/></button>
                            <button onClick={handleConfirmEdit} className="p-1.5 rounded bg-indigo-600 text-white hover:bg-indigo-500"><Check className="w-5 h-5"/></button>
                          </div>
                        </div>
                      )}

                      {prospect.current_notes && (
                        <div className="text-xs text-gray-500 truncate max-w-[200px] mt-1" title={prospect.current_notes}>{prospect.current_notes}</div>
                      )}
                    </div>
                  </td>

                  {/* LINK COLUMN */}
                  {!isDrawerOpen && (
                    <td className="p-4 py-3 relative">
                      <div className="flex items-center gap-2 group/edit max-w-[150px]">
                        <a href={prospect.linkedin_url} target="_blank" rel="noreferrer" className="text-gray-500 hover:text-[#0a66c2] transition-colors p-1.5 rounded-md hover:bg-gray-900 inline-flex items-center gap-1.5 truncate" title={prospect.linkedin_url}>
                          <Link className="w-3.5 h-3.5 flex-shrink-0" />
                          <span className="text-[10px] truncate">{prospect.linkedin_url.replace('https://', '')}</span>
                        </a>
                        <button onClick={() => setEditingField({ id: prospect.id, field: 'linkedin_url', value: prospect.linkedin_url })} className="opacity-0 group-hover/edit:opacity-100 text-gray-500 hover:text-white transition-opacity flex-shrink-0">
                          <Edit2 className="w-3 h-3" />
                        </button>
                      </div>

                      {/* URL Edit Popover */}
                      {editingField?.id === prospect.id && editingField.field === 'linkedin_url' && (
                        <div className="absolute left-0 top-full mt-2 bg-[#111] border border-gray-700 rounded-lg shadow-2xl p-4 z-30 w-80">
                          <p className="text-xs text-gray-500 uppercase font-semibold mb-1 truncate">Old: {prospect.linkedin_url}</p>
                          <input
                            autoFocus
                            value={editingField.value}
                            onChange={e => setEditingField({ ...editingField, value: e.target.value })}
                            onKeyDown={e => e.key === 'Enter' && handleConfirmEdit()}
                            className="bg-[#1a1a1a] border border-gray-600 rounded px-3 py-2 text-white w-full outline-none focus:border-indigo-500 mb-3 text-sm"
                          />
                          <div className="flex justify-end gap-3">
                            <button onClick={() => setEditingField(null)} className="p-1.5 rounded text-gray-400 hover:bg-gray-800 hover:text-white"><X className="w-5 h-5"/></button>
                            <button onClick={handleConfirmEdit} className="p-1.5 rounded bg-indigo-600 text-white hover:bg-indigo-500"><Check className="w-5 h-5"/></button>
                          </div>
                        </div>
                      )}
                    </td>
                  )}

                  {/* PRIORITY COLUMN */}
                  {!isDrawerOpen && (
                    <td className="p-4 py-3">
                      <select 
                        value={prospect.priority} 
                        onChange={(e) => onUpdateProspect(prospect.id, { priority: e.target.value })} 
                        className={`border text-[10px] rounded p-1 outline-none transition-colors uppercase cursor-pointer font-semibold ${pStyles.selectBg}`}
                      >
                        <option value="HIGH" className="bg-[#111] text-rose-400">HIGH</option>
                        <option value="MEDIUM" className="bg-[#111] text-amber-400">MEDIUM</option>
                        <option value="LOW" className="bg-[#111] text-emerald-400">LOW</option>
                      </select>
                    </td>
                  )}

                  {/* LAST INTERACTED COLUMN */}
                  {!isDrawerOpen && (
                    <td className="p-4 py-3 text-xs text-gray-400">
                      <div className="flex items-center gap-2">
                        <span className="w-16">{timeAgo(prospect.last_interacted)}</span>
                        <button 
                          onClick={() => onUpdateProspect(prospect.id, { last_interacted: new Date().toISOString() })}
                          className="p-1.5 bg-[#111] border border-gray-700 hover:bg-gray-800 hover:text-white rounded-md transition-all shadow-sm"
                          title="Log quick interaction (Bump to Now)"
                        >
                          <Zap className="w-3 h-3 text-cyan-400 fill-cyan-400/20" />
                        </button>
                      </div>
                    </td>
                  )}

                  {/* STATUS COLUMN */}
                  <td className="p-4 py-3">
                    <select 
                      value={prospect.status} 
                      onChange={(e) => onUpdateProspect(prospect.id, { status: e.target.value })} 
                      className={`border text-[10px] rounded p-1 outline-none transition-colors cursor-pointer font-semibold uppercase ${getStatusStyles(prospect.status)}`}
                    >
                      <option value="Prospect" className="bg-[#111] text-zinc-400">Prospect</option>
                      <option value="Warming" className="bg-[#111] text-sky-400">Warming</option>
                      <option value="Active" className="bg-[#111] text-emerald-400">Active</option>
                      <option value="Pivot" className="bg-[#111] text-indigo-400">Pivot</option>
                      <option value="Nurture" className="bg-[#111] text-fuchsia-400">Nurture</option>
                      <option value="Failed" className="bg-[#111] text-slate-400">Failed</option>
                    </select>
                  </td>

                  {/* ASSIGNEE COLUMN */}
                  <td className="p-4 py-3">
                    <select 
                      value={prospect.prospect_assignments?.[0]?.teammate_id || 'unassigned'} 
                      onChange={(e) => onUpdateProspect(prospect.id, { teammate_id: e.target.value })} 
                      className={`border text-[10px] rounded p-1 outline-none transition-colors cursor-pointer font-semibold uppercase ${getAssigneeStyles(prospect.prospect_assignments?.[0]?.teammate_id || 'unassigned')}`}
                    >
                      <option value="unassigned" className="bg-[#111] text-gray-400">Unassigned</option>
                      {teammates.map(t => (
                        <option key={t.id} value={t.id} className="bg-[#111] text-gray-300">{t.display_name}</option>
                      ))}
                    </select>
                  </td>

                  {/* ACTION COLUMN */}
                  <td className="p-4 py-3 text-center relative">
                    <div className="flex items-center justify-center gap-1">
                      <button 
                        onClick={() => onSelectProspect(isSelected ? null : prospect.id)}
                        className={`p-1.5 rounded-md transition-colors ${isSelected ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-800 hover:text-white'}`}
                        title="Toggle Profile Drawer"
                      >
                        {isSelected ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                      </button>
                      <button 
                        onClick={() => { setMenuOpenId(menuOpenId === prospect.id ? null : prospect.id); setDeleteConfirmId(null); }}
                        className="p-1.5 text-gray-500 hover:text-white hover:bg-gray-800 rounded-md transition-colors"
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    </div>

                    {/* 3-Dot Menu Dropdown */}
                    {menuOpenId === prospect.id && (
                      <div className="absolute right-8 top-10 bg-[#111] border border-gray-700 rounded-lg shadow-2xl py-2 z-30 w-48 flex flex-col">
                        {deleteConfirmId === prospect.id ? (
                          <div className="px-3 py-2 flex items-center justify-between gap-3">
                            <span className="text-xs text-rose-400 font-semibold pl-1">Confirm Delete?</span>
                            <div className="flex gap-2">
                              <button onClick={() => setDeleteConfirmId(null)} className="p-1.5 rounded text-gray-400 hover:bg-gray-800 hover:text-white"><X className="w-4 h-4"/></button>
                              <button onClick={() => { setMenuOpenId(null); onDeleteProspect(prospect.id); }} className="p-1.5 rounded bg-rose-600 text-white hover:bg-rose-500"><Check className="w-4 h-4"/></button>
                            </div>
                          </div>
                        ) : (
                          <button 
                            onClick={() => setDeleteConfirmId(prospect.id)}
                            className="px-3 py-2 text-xs font-semibold text-rose-500 hover:bg-rose-950/30 flex items-center gap-2 w-full text-left transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
