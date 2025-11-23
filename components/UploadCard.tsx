import React, { useRef, useState } from 'react';
import { Upload, X } from 'lucide-react';
import { UploadedFile } from '../types';

interface UploadCardProps {
  title: string;
  uploadedFile: UploadedFile | null;
  onUpload: (file: File) => void;
  onRemove: () => void;
  icon?: React.ElementType;
}

export const UploadCard: React.FC<UploadCardProps> = ({ title, uploadedFile, onUpload, onRemove, icon: Icon }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onUpload(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onUpload(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  return (
    <div
      className={`relative group flex flex-col items-center justify-center w-full h-64 rounded-2xl border-2 transition-all duration-300 cursor-pointer overflow-hidden
      ${isDragging 
        ? 'border-cyan-400 bg-cyan-900/20' 
        : 'border-dashed border-slate-600 bg-[#ffffff08] hover:border-cyan-500/50 hover:bg-[#ffffff10]'
      }
      ${uploadedFile ? 'border-solid border-cyan-500/30' : ''}
      `}
      onClick={() => !uploadedFile && fileInputRef.current?.click()}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
    >
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept="image/*"
        onChange={handleFileChange}
      />

      {uploadedFile ? (
        <>
          <img 
            src={uploadedFile.previewUrl} 
            alt={title} 
            className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" 
          />
          <div className="absolute bottom-0 left-0 right-0 bg-black/60 p-2 text-xs text-center text-white truncate backdrop-blur-sm">
            {uploadedFile.file.name}
          </div>
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            className="absolute top-3 right-3 p-1.5 bg-red-500/80 rounded-full hover:bg-red-500 text-white transition-colors z-10"
          >
            <X size={16} />
          </button>
        </>
      ) : (
        <div className="flex flex-col items-center space-y-3 text-slate-400 group-hover:text-cyan-400 transition-colors">
          <div className="p-4 rounded-full bg-[#ffffff10] group-hover:bg-cyan-900/30 transition-colors">
            {Icon ? <Icon size={32} /> : <Upload size={32} />}
          </div>
          <span className="text-sm font-medium">{title}</span>
          <span className="text-xs text-slate-500">Kéo thả hoặc chọn ảnh (PNG/JPG)</span>
        </div>
      )}
    </div>
  );
};