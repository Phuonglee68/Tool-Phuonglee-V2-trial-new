import React from 'react';
import { AspectRatio } from '../types';
import { Square, Monitor, Smartphone, Frame } from 'lucide-react';

interface RatioSelectorProps {
  selectedRatio: AspectRatio;
  onChange: (ratio: AspectRatio) => void;
}

export const RatioSelector: React.FC<RatioSelectorProps> = ({ selectedRatio, onChange }) => {
  const options = [
    { value: AspectRatio.SQUARE, label: 'Vuông', icon: Square },
    { value: AspectRatio.RATIO_4_3, label: '4:3', icon: Frame },
    { value: AspectRatio.LANDSCAPE, label: 'Ngang', icon: Monitor },
    { value: AspectRatio.PORTRAIT, label: 'Dọc', icon: Smartphone },
  ];

  return (
    <div className="flex space-x-2 bg-[#ffffff08] p-1.5 rounded-2xl border border-[#ffffff10]">
      {options.map((option) => (
        <button
          key={option.value}
          onClick={() => onChange(option.value)}
          className={`flex-1 flex flex-col items-center justify-center py-3 px-2 rounded-xl text-xs font-medium transition-all duration-300
            ${selectedRatio === option.value
              ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-500/20 scale-105'
              : 'text-slate-400 hover:text-slate-200 hover:bg-[#ffffff10]'
            }
          `}
        >
          <option.icon size={18} className="mb-1" />
          <span>{option.label}</span>
        </button>
      ))}
    </div>
  );
};