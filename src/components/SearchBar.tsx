import { Search, Filter, SortAsc, SortDesc } from 'lucide-react';
import { useState } from 'react';

interface SearchBarProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  filterPriority: string;
  setFilterPriority: (q: string) => void;
  filterStatus: string;
  setFilterStatus: (q: string) => void;
  sortOrder: 'asc' | 'desc';
  setSortOrder: (o: 'asc' | 'desc') => void;
}

export default function SearchBar(props: SearchBarProps) {
  const [showFilters, setShowFilters] = useState(false);

  return (
    <div className="w-full flex flex-col gap-2 relative z-20">
      <div className="flex items-center w-full gap-2 relative">
        <div className="flex-1 relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-500" />
          </div>
          <input
            type="text"
            className="block w-full pl-11 pr-4 py-3 bg-[#111] border border-gray-800 rounded-lg text-gray-200 placeholder-gray-600 focus:outline-none focus:border-gray-600 transition-colors shadow-sm"
            placeholder="Search prospect name..."
            value={props.searchQuery}
            onChange={(e) => props.setSearchQuery(e.target.value)}
          />
        </div>
        
        <button 
          onClick={() => setShowFilters(!showFilters)}
          className={`p-3 border rounded-lg transition-colors flex items-center justify-center ${showFilters || props.filterPriority || props.filterStatus ? 'bg-gray-800 border-gray-700 text-white' : 'bg-[#111] border-gray-800 text-gray-400 hover:bg-gray-800'}`}
        >
          <Filter className="w-5 h-5" />
        </button>
      </div>

      {showFilters && (
        <div className="absolute top-full mt-2 right-0 left-0 bg-[#111] border border-gray-800 p-4 rounded-lg shadow-2xl flex flex-wrap gap-4 items-center">
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500 uppercase font-semibold">Priority</span>
            <select value={props.filterPriority} onChange={(e) => props.setFilterPriority(e.target.value)} className="bg-transparent border border-gray-800 text-sm text-gray-300 rounded p-1.5 outline-none">
              <option value="" className="bg-[#111]">All Priorities</option>
              <option value="HIGH" className="bg-[#111]">High</option>
              <option value="MEDIUM" className="bg-[#111]">Medium</option>
              <option value="LOW" className="bg-[#111]">Low</option>
            </select>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500 uppercase font-semibold">Status</span>
            <select value={props.filterStatus} onChange={(e) => props.setFilterStatus(e.target.value)} className="bg-transparent border border-gray-800 text-sm text-gray-300 rounded p-1.5 outline-none">
              <option value="" className="bg-[#111]">All Statuses</option>
              <option value="Prospect" className="bg-[#111]">Prospect</option>
              <option value="Warming" className="bg-[#111]">Warming</option>
              <option value="Active" className="bg-[#111]">Active</option>
              <option value="Pivot" className="bg-[#111]">Pivot</option>
              <option value="Nurture" className="bg-[#111]">Nurture</option>
              <option value="Failed" className="bg-[#111]">Failed</option>
            </select>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <span className="text-xs text-gray-500 uppercase font-semibold">Sort</span>
            <button onClick={() => props.setSortOrder(props.sortOrder === 'asc' ? 'desc' : 'asc')} className="p-1.5 bg-gray-800 rounded text-gray-300 hover:text-white">
              {props.sortOrder === 'desc' ? <SortDesc className="w-4 h-4" /> : <SortAsc className="w-4 h-4" />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
