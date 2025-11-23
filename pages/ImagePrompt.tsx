import React, { useState } from 'react';
import { UploadCard } from '../components/UploadCard';
import { UploadedFile } from '../types';
import { generatePromptFromImage } from '../services/geminiService';
import { Sparkles, Copy, Check, Image as ImageIcon } from 'lucide-react';
import { useLicense } from '../contexts/LicenseContext';

export const ImagePrompt: React.FC = () => {
  const [sourceImg, setSourceImg] = useState<UploadedFile | null>(null);
  const [userContext, setUserContext] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [generatedResult, setGeneratedResult] = useState('');
  const [isCopied, setIsCopied] = useState(false);
  const { status, setShowActivationModal } = useLicense();

  const handleUpload = (file: File) => {
    const url = URL.createObjectURL(file);
    setSourceImg({ id: Math.random().toString(36).substr(2, 9), file, previewUrl: url });
    setGeneratedResult(''); 
  };

  const handleGenerate = async () => {
    if (status === 'expired') {
      setShowActivationModal(true);
      return;
    }

    if (!sourceImg) {
      alert("Vui lòng tải ảnh lên trước.");
      return;
    }

    setIsProcessing(true);
    setGeneratedResult('');

    try {
      const result = await generatePromptFromImage(sourceImg.file, userContext);
      setGeneratedResult(result);
    } catch (error) {
      console.error(error);
      alert("Có lỗi xảy ra khi phân tích ảnh. Vui lòng thử lại.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCopy = () => {
    if (!generatedResult) return;
    navigator.clipboard.writeText(generatedResult);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="flex-1 flex flex-col lg:flex-row overflow-hidden bg-[#050b14]">
      {/* Left Panel: Configuration (50%) */}
      <div className="w-full lg:w-1/2 flex flex-col gap-6 p-8 bg-[#0f172a] border-r border-slate-800 overflow-y-auto z-10 shadow-2xl">
        
        <div className="mb-2">
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400">
            Tạo Prompt từ Ảnh
          </h1>
          <p className="text-slate-400 text-base mt-2">
            AI sẽ phân tích hình ảnh của bạn để tạo ra mô tả chi tiết hoặc kịch bản sáng tạo.
          </p>
        </div>

        {/* 1. Upload Section */}
        <div className="space-y-4">
          <h3 className="text-cyan-400 text-sm font-bold uppercase tracking-wider mb-3">1. Tải ảnh lên</h3>
          <UploadCard 
            title="Tải Ảnh Để Phân Tích" 
            uploadedFile={sourceImg} 
            onUpload={handleUpload} 
            onRemove={() => {
                setSourceImg(null);
                setGeneratedResult('');
            }}
          />
        </div>

        {/* 2. Optional Description */}
        <div className="space-y-3">
           <h3 className="text-cyan-400 text-sm font-bold uppercase tracking-wider mb-2">2. Mô tả mong muốn (Tùy chọn)</h3>
           <div className="relative">
             <textarea
              className="w-full h-32 bg-[#ffffff08] border border-[#ffffff20] rounded-2xl p-4 text-base text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all resize-none"
              placeholder="Ví dụ: 'tạo một video quảng cáo cho sản phẩm cà phê', 'làm cho cảnh này trở nên ma mị hơn'..."
              maxLength={500}
              value={userContext}
              onChange={(e) => setUserContext(e.target.value)}
             />
             <div className="absolute bottom-3 right-4 text-xs text-slate-500">{userContext.length}/500</div>
           </div>
        </div>

        {/* Action Button */}
        <div className="pt-4 pb-6 mt-auto">
          <button
            onClick={handleGenerate}
            disabled={isProcessing || !sourceImg}
            className={`w-full py-4 rounded-2xl font-bold text-lg flex items-center justify-center space-x-2 transition-all duration-300 shadow-lg
              ${isProcessing || !sourceImg
                ? 'bg-slate-700 text-slate-500 cursor-not-allowed' 
                : 'bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white shadow-cyan-500/20 hover:shadow-cyan-500/40 transform hover:-translate-y-0.5'
              }
            `}
          >
            {isProcessing ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Đang phân tích...</span>
              </>
            ) : (
              <>
                <Sparkles size={20} />
                <span>Tạo Prompt</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Right Panel: Result (50%) */}
      <div className="w-full lg:w-1/2 bg-[#050b14] p-8 overflow-y-auto flex flex-col relative">
         {/* Background decoration */}
         <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
            <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-pink-900/15 rounded-full blur-[120px]"></div>
            <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-purple-900/10 rounded-full blur-[100px]"></div>
         </div>

        <div className="z-10 flex-1 flex flex-col w-full h-full">
          <div className="flex items-center justify-between mb-6">
             <h2 className="text-2xl font-bold text-white flex items-center">
              <span className="w-2 h-8 bg-gradient-to-b from-cyan-400 to-purple-500 rounded-full mr-3 shadow-[0_0_15px_rgba(34,211,238,0.5)]"></span>
              Prompt Được Tạo Ra
            </h2>
            {generatedResult && (
              <button
                onClick={handleCopy}
                className="flex items-center space-x-2 px-4 py-2 rounded-full bg-[#ffffff10] border border-[#ffffff20] text-slate-300 hover:bg-[#ffffff20] hover:text-white transition-colors text-sm"
              >
                {isCopied ? <Check size={16} className="text-green-400" /> : <Copy size={16} />}
                <span>{isCopied ? 'Đã sao chép' : 'Copy'}</span>
              </button>
            )}
          </div>

          <div className="flex-1 min-h-[500px] bg-[#ffffff05] border border-[#ffffff10] rounded-3xl p-8 backdrop-blur-sm overflow-hidden flex flex-col">
            {generatedResult ? (
              <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                 <div className="prose prose-invert prose-p:text-slate-300 prose-headings:text-cyan-300 max-w-none whitespace-pre-line">
                    {generatedResult}
                 </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-500">
                 <div className="w-28 h-28 rounded-full bg-[#ffffff05] flex items-center justify-center mb-6 border border-dashed border-slate-700">
                    <ImageIcon size={48} className="text-slate-600" />
                 </div>
                 <p className="text-xl font-medium text-slate-300">Prompt được tạo ra sẽ xuất hiện ở đây</p>
                 <p className="text-sm text-slate-500 mt-2">Tải ảnh lên để bắt đầu phân tích</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};