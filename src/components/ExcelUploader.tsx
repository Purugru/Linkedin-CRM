import { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { supabase } from '@/lib/supabase';
import { Upload } from 'lucide-react';

interface ExcelUploaderProps {
  onUploaded: () => void;
  teammates: any[];
}

export default function ExcelUploader({ onUploaded, teammates }: ExcelUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const processFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json(worksheet);

      const toInsert = json.map((row: any) => {
        // Auto format Priority (High -> HIGH)
        let prio = (row.Priority || 'LOW').toString().toUpperCase().trim();
        if (!['HIGH', 'MEDIUM', 'LOW'].includes(prio)) prio = 'LOW';
        
        // Auto format Status (new -> Warming)
        let rawStatus = (row.Status || 'Warming').toString().trim().toLowerCase();
        let stat = 'Warming';
        if (rawStatus === 'active') stat = 'Active';
        if (rawStatus === 'pivot') stat = 'Pivot';
        if (rawStatus === 'nurture') stat = 'Nurture';
        if (rawStatus === 'prospect') stat = 'Prospect';
        if (rawStatus === 'failed') stat = 'Failed';

        return {
          name: row.Name || 'Unknown',
          linkedin_url: row['LinkedIn URL'] || row.LinkedIn || '',
          priority: prio,
          status: stat,
          current_notes: row.Notes || row.current_notes || '',
        };
      });

      if (toInsert.length > 0) {
        const { error } = await supabase.from('prospects').insert(toInsert);
        if (error) {
          console.error("Bulk insert error:", error);
          alert("Error importing data: " + error.message);
        } else {
          onUploaded();
        }
      }
    } catch (err) {
      console.error(err);
      alert("Failed to parse Excel file.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <>
      <input 
        type="file" 
        accept=".xlsx, .xls, .csv" 
        className="hidden" 
        ref={fileInputRef} 
        onChange={processFile} 
      />
      <button 
        onClick={handleUploadClick}
        disabled={isUploading}
        className="bg-[#1a1a1a] border border-gray-800 hover:bg-gray-800 text-gray-300 px-4 py-2 rounded-md text-sm font-semibold transition-colors flex items-center gap-2"
      >
        <Upload className="w-4 h-4" />
        {isUploading ? 'Importing...' : 'Import Excel'}
      </button>
    </>
  );
}
