import { Prospect } from '@/lib/types';
import { Link } from 'lucide-react';

interface PriorityMatrixProps {
  prospects: Prospect[];
  teammates: any[];
  onSelectProspect: (id: string) => void;
  onUpdateProspect: (id: string, updates: any) => void;
  selectedProspectId: string | null;
}

export default function PriorityMatrix({ prospects, teammates, onSelectProspect, onUpdateProspect, selectedProspectId }: PriorityMatrixProps) {
  
  const columns = [
    { title: 'High Priority', priority: 'HIGH', border: 'border-rose-500/20' },
    { title: 'Medium Priority', priority: 'MEDIUM', border: 'border-amber-500/20' },
    { title: 'Low Priority', priority: 'LOW', border: 'border-emerald-500/20' },
  ];

  return (
    <div className="w-full flex-1 h-full overflow-hidden flex flex-col">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1 min-h-0">
        {columns.map(col => (
          <div key={col.priority} className="flex flex-col bg-[#0a0a0a] rounded-lg border border-gray-800 overflow-hidden relative">
            <div className={`p-3 bg-[#111] border-b ${col.border}`}>
              <h2 className="text-sm font-semibold text-gray-300 flex items-center justify-between">
                {col.title}
                <span className="text-xs bg-gray-800 px-2 py-0.5 rounded text-gray-400">
                  {prospects.filter(p => p.priority === col.priority).length}
                </span>
              </h2>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar">
              {prospects.filter(p => p.priority === col.priority).map(prospect => (
                <div
                  key={prospect.id}
                  onClick={() => onSelectProspect(prospect.id)}
                  className={`
                    p-3 rounded-md cursor-pointer transition-colors border
                    ${selectedProspectId === prospect.id 
                      ? 'bg-gray-800 border-gray-600' 
                      : 'bg-[#111] border-gray-800 hover:border-gray-700 hover:bg-[#151515]'}
                  `}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-medium text-gray-200 text-sm pr-2">{prospect.name}</h3>
                    <a href={prospect.linkedin_url} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="text-gray-500 hover:text-[#0a66c2] transition-colors p-1">
                      <Link className="w-3.5 h-3.5" />
                    </a>
                  </div>
                  
                  {prospect.current_notes && (
                    <p className="text-xs text-gray-500 line-clamp-1 mb-3">
                      {prospect.current_notes}
                    </p>
                  )}

                  <div className="flex gap-1.5 items-center flex-wrap pt-2 border-t border-gray-800/60" onClick={e => e.stopPropagation()}>
                    <select 
                      value={prospect.priority} 
                      onChange={(e) => onUpdateProspect(prospect.id, { priority: e.target.value })} 
                      className="bg-transparent border border-gray-700/50 text-gray-400 text-[10px] rounded p-1 outline-none hover:bg-gray-800 transition-colors uppercase cursor-pointer"
                    >
                      <option value="HIGH">HIGH</option>
                      <option value="MEDIUM">MEDIUM</option>
                      <option value="LOW">LOW</option>
                    </select>

                    <select 
                      value={prospect.status} 
                      onChange={(e) => onUpdateProspect(prospect.id, { status: e.target.value })} 
                      className="bg-transparent border border-gray-700/50 text-gray-400 text-[10px] rounded p-1 outline-none hover:bg-gray-800 transition-colors cursor-pointer"
                    >
                      <option value="Prospect">Prospect</option>
                      <option value="Warming">Warming</option>
                      <option value="Active">Active</option>
                      <option value="Pivot">Pivot</option>
                      <option value="Nurture">Nurture</option>
                      <option value="Failed">Failed</option>
                    </select>

                    <select 
                      value={prospect.prospect_assignments?.[0]?.teammate_id || 'unassigned'} 
                      onChange={(e) => onUpdateProspect(prospect.id, { teammate_id: e.target.value })} 
                      className="bg-transparent border border-gray-700/50 text-gray-400 text-[10px] rounded p-1 outline-none hover:bg-gray-800 transition-colors cursor-pointer ml-auto"
                    >
                      <option value="unassigned">Unassigned</option>
                      {teammates.map(t => (
                        <option key={t.id} value={t.id}>{t.display_name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
