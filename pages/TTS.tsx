import React, { useState, useRef } from 'react';
import { generateSpeech } from '../services/geminiService';
import { Mic, Download, Play, Volume2, AlertCircle } from 'lucide-react';
import { useLicense } from '../contexts/LicenseContext';

// Maps description to Gemini voice names
const VOICE_OPTIONS = [
  { id: 'Kore', label: 'Nữ - Truyền Cảm', desc: 'Giọng ấm áp, thích hợp kể chuyện, podcast' },
  { id: 'Zephyr', label: 'Nữ - Bản Tin', desc: 'Giọng trong trẻo, chuyên nghiệp, đọc tin tức' },
  { id: 'Puck', label: 'Nam - Năng Động', desc: 'Giọng trẻ trung, review sản phẩm, quảng cáo' },
  { id: 'Fenrir', label: 'Nam - Lịch Lãm', desc: 'Giọng trầm ổn, phim tài liệu, phỏng vấn' },
  { id: 'Charon', label: 'Nam - Sâu Lắng', desc: 'Giọng dày, uy lực, đọc sách nói' },
];

export const TTS: React.FC = () => {
  const [text, setText] = useState('');
  const [selectedVoice, setSelectedVoice] = useState(VOICE_OPTIONS[0].id);
  const [isGenerating, setIsGenerating] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const { status, setShowActivationModal } = useLicense();

  const handleGenerate = async () => {
    if (status === 'expired') {
      setShowActivationModal(true);
      return;
    }

    if (!text.trim()) {
      alert("Vui lòng nhập văn bản.");
      return;
    }

    setIsGenerating(true);
    setAudioUrl(null);
    setError(null);

    try {
      const url = await generateSpeech(text, selectedVoice);
      setAudioUrl(url);
    } catch (err) {
      console.error(err);
      setError("Có lỗi xảy ra khi tạo giọng nói. Vui lòng thử lại.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!audioUrl) return;
    const link = document.createElement('a');
    link.href = audioUrl;
    link.download = `tts-audio-${Date.now()}.wav`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex-1 flex flex-col lg:flex-row overflow-hidden bg-[#050b14]">
      {/* Left Panel: Configuration (50%) */}
      <div className="w-full lg:w-1/2 flex flex-col gap-6 p-8 bg-[#0f172a] border-r border-slate-800 overflow-y-auto z-10 shadow-2xl">
        
        <div className="mb-2">
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400">
            Văn bản thành Giọng nói
          </h1>
          <p className="text-slate-400 text-base mt-2">
            Chuyển đổi văn bản của bạn thành giọng đọc AI tự nhiên ngay lập tức.
          </p>
        </div>

        {/* 1. Text Input */}
        <div className="space-y-3">
          <h3 className="text-cyan-400 text-sm font-bold uppercase tracking-wider mb-2">1. Nhập văn bản</h3>
          <div className="relative">
            <textarea
              className="w-full h-48 bg-[#ffffff08] border border-[#ffffff20] rounded-2xl p-4 text-base text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all resize-none"
              placeholder="Nhập nội dung bạn muốn chuyển đổi thành giọng nói ở đây…"
              maxLength={1000}
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <div className="absolute bottom-3 right-4 text-xs text-slate-500">{text.length}/1000</div>
          </div>
        </div>

        {/* 2. Voice Selection */}
        <div className="space-y-3">
           <h3 className="text-cyan-400 text-sm font-bold uppercase tracking-wider mb-2">2. Chọn giọng đọc</h3>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
             {VOICE_OPTIONS.map((voice) => (
               <label 
                 key={voice.id}
                 className={`flex items-center p-4 rounded-2xl border cursor-pointer transition-all
                   ${selectedVoice === voice.id 
                     ? 'bg-cyan-900/20 border-cyan-500 shadow-lg shadow-cyan-500/10' 
                     : 'bg-[#ffffff08] border-[#ffffff10] hover:border-cyan-500/50 hover:bg-[#ffffff15]'
                   }
                 `}
               >
                 <input
                   type="radio"
                   name="voice"
                   value={voice.id}
                   checked={selectedVoice === voice.id}
                   onChange={(e) => setSelectedVoice(e.target.value)}
                   className="hidden"
                 />
                 <div className={`p-2.5 rounded-full mr-3 ${selectedVoice === voice.id ? 'bg-cyan-500 text-white' : 'bg-slate-700 text-slate-400'}`}>
                   <Mic size={18} />
                 </div>
                 <div className="flex-1">
                   <div className="text-sm font-bold text-white">{voice.label}</div>
                   <div className="text-xs text-slate-500">{voice.desc}</div>
                 </div>
                 {selectedVoice === voice.id && (
                   <div className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]"></div>
                 )}
               </label>
             ))}
           </div>
        </div>

        {/* Action Button */}
        <div className="pt-4 pb-6 mt-auto">
          <button
            onClick={handleGenerate}
            disabled={isGenerating || !text.trim()}
            className={`w-full py-4 rounded-2xl font-bold text-lg flex items-center justify-center space-x-2 transition-all duration-300 shadow-lg
              ${isGenerating || !text.trim()
                ? 'bg-slate-700 text-slate-500 cursor-not-allowed' 
                : 'bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white shadow-cyan-500/20 hover:shadow-cyan-500/40 transform hover:-translate-y-0.5'
              }
            `}
          >
            {isGenerating ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Đang xử lý...</span>
              </>
            ) : (
              <>
                <Volume2 size={20} />
                <span>Tạo Âm Thanh</span>
              </>
            )}
          </button>
          {error && (
            <div className="mt-3 p-3 bg-red-500/10 border border-red-500/30 rounded-lg flex items-center text-sm text-red-400">
              <AlertCircle size={16} className="mr-2 flex-shrink-0" />
              {error}
            </div>
          )}
        </div>
      </div>

      {/* Right Panel: Result (50%) */}
      <div className="w-full lg:w-1/2 bg-[#050b14] p-8 overflow-y-auto flex flex-col relative">
         {/* Background decoration */}
         <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
            <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-blue-900/15 rounded-full blur-[120px]"></div>
            <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-indigo-900/10 rounded-full blur-[100px]"></div>
         </div>

        <div className="z-10 flex-1 flex flex-col w-full h-full justify-center items-center">
          <h2 className="text-2xl font-bold text-white mb-8 flex items-center self-start w-full max-w-2xl">
            <span className="w-2 h-8 bg-gradient-to-b from-cyan-400 to-purple-500 rounded-full mr-3 shadow-[0_0_15px_rgba(34,211,238,0.5)]"></span>
            Kết Quả
          </h2>

          <div className="w-full max-w-2xl min-h-[400px] bg-[#ffffff05] border border-[#ffffff10] rounded-3xl p-8 backdrop-blur-sm flex flex-col items-center justify-center relative shadow-2xl">
            {audioUrl ? (
              <div className="w-full flex flex-col items-center space-y-10 animate-fadeIn">
                {/* Visualizer Placeholder */}
                <div className="flex items-center justify-center space-x-2 h-24 mb-4">
                  {[...Array(10)].map((_, i) => (
                    <div 
                      key={i} 
                      className="w-3 bg-cyan-500 rounded-full animate-pulse shadow-[0_0_10px_#22d3ee]"
                      style={{ 
                        height: `${Math.random() * 60 + 20}px`,
                        animationDelay: `${i * 0.1}s`
                      }}
                    ></div>
                  ))}
                </div>

                <audio 
                  ref={audioRef} 
                  controls 
                  src={audioUrl} 
                  className="w-full h-14 rounded-lg" 
                  autoPlay
                />

                <div className="flex space-x-4 pt-4">
                  <button
                    onClick={() => audioRef.current?.play()}
                    className="flex items-center space-x-2 px-8 py-3 bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-full transition-all border border-slate-600"
                  >
                    <Play size={18} />
                    <span>Phát lại</span>
                  </button>
                  <button 
                    onClick={handleDownload}
                    className="flex items-center space-x-2 px-8 py-3 bg-cyan-500 hover:bg-cyan-400 text-white font-bold rounded-full shadow-lg transition-all shadow-cyan-500/30 hover:scale-105"
                  >
                    <Download size={18} />
                    <span>Tải Xuống .WAV</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-slate-500">
                 <div className="w-28 h-28 rounded-full bg-[#ffffff05] flex items-center justify-center mb-6 border border-dashed border-slate-700 group">
                    <Volume2 size={48} className="text-slate-600 group-hover:text-cyan-400 transition-colors" />
                 </div>
                 <p className="text-xl font-medium text-slate-300">Âm thanh được tạo ra sẽ xuất hiện ở đây</p>
                 <p className="text-sm text-slate-500 mt-2 max-w-xs text-center">Chọn giọng đọc và nhập nội dung để bắt đầu trải nghiệm giọng nói AI.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};