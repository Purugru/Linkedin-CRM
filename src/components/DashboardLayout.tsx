"use client";
import { useState, useEffect } from 'react';
import { Prospect } from '@/lib/types';
import SearchBar from './SearchBar';
import PriorityMatrix from './PriorityMatrix';
import ListView from './ListView';
import ProfileDrawer from './ProfileDrawer';
import AddProspectModal from './AddProspectModal';
import ExcelUploader from './ExcelUploader';
import SettingsModal from './SettingsModal';
import { supabase } from '@/lib/supabase';
import { LayoutList, LayoutDashboard, Settings } from 'lucide-react';

export default function DashboardLayout() {
  const [activeTab, setActiveTab] = useState<'home' | 'full'>('home');
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');

  const [searchQuery, setSearchQuery] = useState('');
  const [filterPriority, setFilterPriority] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [filterAssignee, setFilterAssignee] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  
  const [selectedProspectId, setSelectedProspectId] = useState<string | null>(null);
  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [teammates, setTeammates] = useState<any[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  async function fetchData() {
    const { data: tmData } = await supabase.from('teammates').select('*');
    if (tmData) setTeammates(tmData);

    const { data, error } = await supabase
      .from('prospects')
      .select(`
        *,
        prospect_assignments(
          teammate_id,
          teammates(display_name)
        )
      `)
      .order('last_interacted', { ascending: false });

    if (!error) {
      setProspects(data || []);
    }
  }

  useEffect(() => {
    fetchData();

    const channel = supabase.channel('prospects-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'prospects' }, () => fetchData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'prospect_assignments' }, () => fetchData())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    }
  }, []);

  const selectedProspect = selectedProspectId 
    ? prospects.find(p => p.id === selectedProspectId) || null 
    : null;

  async function handleInlineUpdate(id: string, updates: any) {
    setProspects(prev => prev.map(p => {
      if (p.id === id) {
        if (updates.teammate_id !== undefined) {
          const tId = updates.teammate_id;
          if (tId === 'unassigned') {
            return { ...p, prospect_assignments: [] };
          } else {
            const teammate = teammates.find(t => t.id === tId);
            return { ...p, prospect_assignments: [{ teammate_id: tId, teammates: { display_name: teammate?.display_name || '' } }] };
          }
        }
        return { ...p, ...updates };
      }
      return p;
    }));

    if (updates.teammate_id !== undefined) {
       const tId = updates.teammate_id;
       if (tId === 'unassigned') {
         await supabase.from('prospect_assignments').delete().eq('prospect_id', id);
       } else {
         const { data } = await supabase.from('prospect_assignments').select('*').eq('prospect_id', id);
         if (data && data.length > 0) {
            await supabase.from('prospect_assignments').update({ teammate_id: tId }).eq('prospect_id', id);
         } else {
            await supabase.from('prospect_assignments').insert({ prospect_id: id, teammate_id: tId });
         }
       }
    } else {
       await supabase.from('prospects').update(updates).eq('id', id);
    }
  }

  async function handleDeleteProspect(id: string) {
    // Optimistic delete
    setProspects(prev => prev.filter(p => p.id !== id));
    if (selectedProspectId === id) setSelectedProspectId(null);
    
    try {
      await supabase.from('prospect_assignments').delete().eq('prospect_id', id);
      await supabase.from('interaction_logs').delete().eq('prospect_id', id);
      await supabase.from('prospects').delete().eq('id', id);
    } catch (e) {
      console.error("Failed to delete prospect", e);
      fetchData(); // revert
    }
  }

  let displayProspects = prospects.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));
  if (filterPriority) displayProspects = displayProspects.filter(p => p.priority === filterPriority);
  if (filterStatus) displayProspects = displayProspects.filter(p => p.status === filterStatus);
  if (filterAssignee) {
    if (filterAssignee === 'unassigned') {
      displayProspects = displayProspects.filter(p => !p.prospect_assignments || p.prospect_assignments.length === 0);
    } else {
      displayProspects = displayProspects.filter(p => p.prospect_assignments?.some(a => a.teammate_id === filterAssignee));
    }
  }

  if (activeTab === 'home') {
    displayProspects = displayProspects.filter(p => p.priority === 'HIGH');
  }

  displayProspects = displayProspects.sort((a, b) => {
    const valA = a.priority === 'HIGH' ? 3 : a.priority === 'MEDIUM' ? 2 : 1;
    const valB = b.priority === 'HIGH' ? 3 : b.priority === 'MEDIUM' ? 2 : 1;
    if (sortOrder === 'desc') return valB - valA;
    return valA - valB;
  });

  return (
    <div className="h-screen bg-[#050505] flex flex-col font-sans overflow-hidden text-gray-200">
      
      <header className="flex items-center justify-between px-6 py-4 border-b border-gray-800 bg-[#0a0a0a] z-20 relative shadow-sm">
        <div className="flex gap-4">
          <button 
            onClick={() => setActiveTab('home')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'home' ? 'bg-gray-800 text-white' : 'text-gray-400 hover:text-white'}`}
          >
            Home
          </button>
          <button 
            onClick={() => setActiveTab('full')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'full' ? 'bg-gray-800 text-white' : 'text-gray-400 hover:text-white'}`}
          >
            Full List
          </button>
        </div>
        <div className="flex gap-3 items-center">
          {activeTab === 'full' && (
            <div className="flex bg-[#111] border border-gray-800 rounded-md p-1 mr-4">
              <button onClick={() => setViewMode('list')} className={`p-1.5 rounded ${viewMode === 'list' ? 'bg-gray-800 text-white shadow-sm' : 'text-gray-500 hover:text-white'}`}><LayoutList className="w-4 h-4" /></button>
              <button onClick={() => setViewMode('kanban')} className={`p-1.5 rounded ${viewMode === 'kanban' ? 'bg-gray-800 text-white shadow-sm' : 'text-gray-500 hover:text-white'}`}><LayoutDashboard className="w-4 h-4" /></button>
            </div>
          )}
          <ExcelUploader onUploaded={fetchData} teammates={teammates} />
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-md text-sm font-semibold transition-colors shadow-sm"
          >
            New Prospect
          </button>
          <button 
            onClick={() => setIsSettingsModalOpen(true)}
            className="p-2 ml-2 text-gray-500 hover:text-white hover:bg-gray-800 rounded-md transition-colors"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>
      
      <main className="flex-1 overflow-hidden flex w-full relative">
        
        {/* HOMEPAGE 50/50 LAYOUT */}
        {activeTab === 'home' && (
          <div className="flex-1 flex flex-col h-full overflow-hidden relative transition-all duration-300">
            {/* Top Half (50vh) */}
            <div className="w-full h-1/2 flex flex-col justify-end items-center px-6 pb-10 relative">
              <div className="w-full max-w-4xl flex flex-col justify-center h-full pt-10">
                <h1 className="text-3xl font-light text-center mb-6 text-gray-400">Search high priority prospects</h1>
                <SearchBar 
                  searchQuery={searchQuery} setSearchQuery={setSearchQuery} 
                  filterPriority={filterPriority} setFilterPriority={setFilterPriority}
                  filterStatus={filterStatus} setFilterStatus={setFilterStatus}
                  sortOrder={sortOrder} setSortOrder={setSortOrder}
                />
                
                {/* Centered Assignee Buttons */}
                <div className="flex items-center justify-center gap-2 mt-6 flex-wrap">
                  <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mr-2">Assigned Under:</span>
                  <button 
                    onClick={() => setFilterAssignee('')} 
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all shadow-sm ${!filterAssignee ? 'bg-indigo-600 text-white border-transparent' : 'bg-[#111] text-gray-400 border border-gray-800 hover:bg-gray-800'}`}
                  >
                    All
                  </button>
                  {teammates.map(t => (
                    <button 
                      key={t.id} 
                      onClick={() => setFilterAssignee(t.id)} 
                      className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all shadow-sm ${filterAssignee === t.id ? 'bg-indigo-600 text-white border-transparent' : 'bg-[#111] text-gray-400 border border-gray-800 hover:bg-gray-800'}`}
                    >
                      {t.display_name}
                    </button>
                  ))}
                  <button 
                    onClick={() => setFilterAssignee('unassigned')} 
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all shadow-sm ${filterAssignee === 'unassigned' ? 'bg-indigo-600 text-white border-transparent' : 'bg-[#111] text-gray-400 border border-gray-800 hover:bg-gray-800'}`}
                  >
                    Unassigned
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Half (50vh) - Items start prevents stretching vertically */}
            <div className="w-full h-1/2 flex justify-center items-start pt-6 px-6 pb-6 overflow-hidden">
              {/* Max height of full parent, shrink to fit if smaller */}
              <div className={`w-full flex flex-col max-h-full ${selectedProspectId ? 'max-w-none' : 'max-w-6xl'} transition-all duration-300`}>
                <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 pb-2 flex-shrink-0">High Priority List</h2>
                {/* min-h-0 allows overflow-y-auto to work when height exceeds parent */}
                <div className="overflow-hidden min-h-0 relative flex flex-col">
                  <ListView 
                    prospects={displayProspects} 
                    teammates={teammates}
                    selectedProspectId={selectedProspectId}
                    onSelectProspect={setSelectedProspectId}
                    onUpdateProspect={handleInlineUpdate}
                    onDeleteProspect={handleDeleteProspect}
                    isDrawerOpen={!!selectedProspectId}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* FULL LIST LAYOUT */}
        {activeTab === 'full' && (
          <div className="flex-1 flex flex-col h-full overflow-y-auto overflow-x-hidden relative transition-all duration-300">
            <div className="w-full flex-1 flex flex-col items-center">
              <div className="w-full max-w-4xl px-6 mt-6 mb-6">
                <SearchBar 
                  searchQuery={searchQuery} setSearchQuery={setSearchQuery} 
                  filterPriority={filterPriority} setFilterPriority={setFilterPriority}
                  filterStatus={filterStatus} setFilterStatus={setFilterStatus}
                  sortOrder={sortOrder} setSortOrder={setSortOrder}
                />
                <div className="flex items-center justify-center gap-2 mt-6 flex-wrap">
                  <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mr-2">Assigned Under:</span>
                  <button onClick={() => setFilterAssignee('')} className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all shadow-sm ${!filterAssignee ? 'bg-indigo-600 text-white border-transparent' : 'bg-[#111] text-gray-400 border border-gray-800 hover:bg-gray-800'}`}>All</button>
                  {teammates.map(t => (
                    <button key={t.id} onClick={() => setFilterAssignee(t.id)} className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all shadow-sm ${filterAssignee === t.id ? 'bg-indigo-600 text-white border-transparent' : 'bg-[#111] text-gray-400 border border-gray-800 hover:bg-gray-800'}`}>{t.display_name}</button>
                  ))}
                  <button onClick={() => setFilterAssignee('unassigned')} className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all shadow-sm ${filterAssignee === 'unassigned' ? 'bg-indigo-600 text-white border-transparent' : 'bg-[#111] text-gray-400 border border-gray-800 hover:bg-gray-800'}`}>Unassigned</button>
                </div>
              </div>

              <div className={`w-full flex-1 px-6 pb-6 overflow-hidden flex flex-col ${selectedProspectId ? 'max-w-none' : 'max-w-6xl'} transition-all duration-300`}>
                {viewMode === 'list' && (
                  <div className="w-full flex-1 flex flex-col min-h-0 relative">
                     <ListView 
                       prospects={displayProspects} 
                       teammates={teammates}
                       selectedProspectId={selectedProspectId}
                       onSelectProspect={setSelectedProspectId}
                       onUpdateProspect={handleInlineUpdate}
                       onDeleteProspect={handleDeleteProspect}
                       isDrawerOpen={!!selectedProspectId}
                     />
                  </div>
                )}
                {viewMode === 'kanban' && (
                  <div className="w-full flex-1 flex flex-col min-h-0 relative">
                     <PriorityMatrix 
                       prospects={displayProspects} 
                       teammates={teammates}
                       selectedProspectId={selectedProspectId}
                       onSelectProspect={setSelectedProspectId}
                       onUpdateProspect={handleInlineUpdate}
                     />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Side Pane Profile */}
        {selectedProspectId && (
          <ProfileDrawer 
            prospect={selectedProspect} 
            onClose={() => setSelectedProspectId(null)} 
            onProspectUpdated={fetchData}
            teammates={teammates}
          />
        )}

        {isAddModalOpen && (
          <AddProspectModal onClose={() => setIsAddModalOpen(false)} onAdded={fetchData} />
        )}

        {isSettingsModalOpen && (
          <SettingsModal 
            onClose={() => setIsSettingsModalOpen(false)} 
            teammates={teammates} 
            onTeammatesChanged={fetchData} 
            onDataChanged={() => { fetchData(); setSelectedProspectId(null); }} 
          />
        )}
      </main>
    </div>
  );
}
