import React, { useState } from 'react';
import { UploadCard } from '../components/UploadCard';
import { UploadedFile } from '../types';
import { editImage } from '../services/geminiService';
import { Sparkles, Download, Maximize2, X, Edit, Image as ImageIcon } from 'lucide-react';
import { useLicense } from '../contexts/LicenseContext';

export const EditImage: React.FC = () => {
  const [sourceImg, setSourceImg] = useState<UploadedFile | null>(null);
  const [prompt, setPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultImg, setResultImg] = useState<string | null>(null);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const { status, setShowActivationModal } = useLicense();

  const handleUpload = (file: File) => {
    const url = URL.createObjectURL(file);
    setSourceImg({ id: Math.random().toString(36).substr(2, 9), file, previewUrl: url });
    setResultImg(null); // Clear previous result when new image uploaded
  };

  const handleEdit = async () => {
    if (status === 'expired') {
      setShowActivationModal(true);
      return;
    }

    if (!sourceImg) {
      alert("Vui lòng tải ảnh để chỉnh sửa.");
      return;
    }
    if (!prompt.trim()) {
      alert("Vui lòng nhập yêu cầu chỉnh sửa.");
      return;
    }

    setIsProcessing(true);
    setResultImg(null);

    try {
      const image = await editImage(sourceImg.file, prompt);
      setResultImg(image);
    } catch (error) {
      console.error(error);
      alert("Có lỗi xảy ra khi sửa ảnh. Vui lòng kiểm tra API Key hoặc thử lại.");
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadImage = () => {
    if (!resultImg) return;
    const link = document.createElement('a');
    link.href = resultImg;
    link.download = `edited-image-${Date.now()}.png`;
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
            Chỉnh sửa ảnh bằng AI
          </h1>
          <p className="text-slate-400 text-base mt-2">
            Tải lên một bức ảnh và sử dụng các công cụ AI để biến đổi hình ảnh của bạn.
          </p>
        </div>

        {/* 1. Upload Section */}
        <div className="space-y-4">
          <h3 className="text-cyan-400 text-sm font-bold uppercase tracking-wider mb-3">1. Upload ảnh</h3>
          <UploadCard 
            title="Tải Ảnh Để Chỉnh Sửa" 
            uploadedFile={sourceImg} 
            onUpload={handleUpload} 
            onRemove={() => {
                setSourceImg(null);
                setResultImg(null);
            }}
          />
        </div>

        {/* 2. Edit Prompt */}
        <div className="space-y-3">
           <h3 className="text-cyan-400 text-sm font-bold uppercase tracking-wider mb-2">2. Mô tả chỉnh sửa</h3>
           <div className="relative">
             <textarea
              className="w-full h-40 bg-[#ffffff08] border border-[#ffffff20] rounded-2xl p-4 text-base text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all resize-none"
              placeholder="Ví dụ: 'xóa vật thể phía sau', 'làm sáng khuôn mặt', 'tăng màu sắc'..."
              maxLength={300}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
             />
             <div className="absolute bottom-3 right-4 text-xs text-slate-500">{prompt.length}/300</div>
           </div>
        </div>

        {/* Action Button */}
        <div className="pt-4 pb-6 mt-auto">
          <button
            onClick={handleEdit}
            disabled={isProcessing || !sourceImg || !prompt.trim()}
            className={`w-full py-4 rounded-2xl font-bold text-lg flex items-center justify-center space-x-2 transition-all duration-300 shadow-lg
              ${isProcessing || !sourceImg || !prompt.trim()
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
                <span>Đang xử lý...</span>
              </>
            ) : (
              <>
                <Edit size={20} />
                <span>Tạo Ảnh Đã Chỉnh Sửa</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Right Panel: Preview (50%) */}
      <div className="w-full lg:w-1/2 bg-[#050b14] p-8 overflow-y-auto flex flex-col relative">
         {/* Background decoration */}
         <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
            <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-orange-900/15 rounded-full blur-[120px]"></div>
            <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-amber-900/10 rounded-full blur-[100px]"></div>
         </div>

        <div className="z-10 flex-1 flex flex-col w-full h-full">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
            <span className="w-2 h-8 bg-gradient-to-b from-cyan-400 to-purple-500 rounded-full mr-3 shadow-[0_0_15px_rgba(34,211,238,0.5)]"></span>
            Kết Quả
          </h2>

          <div className="flex-1 min-h-[500px] bg-[#ffffff05] border border-[#ffffff10] rounded-3xl p-6 backdrop-blur-sm flex items-center justify-center">
            {resultImg ? (
              <div className="relative w-full h-full flex items-center justify-center group">
                 <img 
                  src={resultImg} 
                  alt="Edited Result" 
                  className="max-w-full max-h-full object-contain rounded-xl shadow-2xl shadow-black/50"
                 />
                 
                 <div className="absolute bottom-8 flex space-x-4 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 backdrop-blur-[2px] p-2 rounded-full">
                    <button 
                      onClick={() => setIsLightboxOpen(true)}
                      className="flex items-center space-x-2 px-6 py-3 bg-white/10 backdrop-blur-md text-white font-medium rounded-full border border-white/20 hover:bg-white/20 transition-all"
                    >
                       <Maximize2 size={20} />
                       <span>Xem lớn</span>
                    </button>
                    <button 
                      onClick={downloadImage}
                      className="flex items-center space-x-2 px-6 py-3 bg-cyan-500 text-white font-bold rounded-full shadow-lg hover:bg-cyan-400 hover:scale-105 transition-all shadow-cyan-500/30"
                    >
                      <Download size={20} />
                      <span>Tải Xuống</span>
                    </button>
                 </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-slate-500">
                 <div className="w-28 h-28 rounded-full bg-[#ffffff05] flex items-center justify-center mb-6 border border-dashed border-slate-700">
                    <ImageIcon size={48} className="text-slate-600" />
                 </div>
                 <p className="text-xl font-medium text-slate-300">Ảnh đã chỉnh sửa sẽ xuất hiện ở đây</p>
                 <p className="text-sm text-slate-500 mt-2">Hãy upload và nhập yêu cầu để AI làm việc!</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Lightbox */}
      {isLightboxOpen && resultImg && (
        <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl flex items-center justify-center p-8">
           <button 
             onClick={() => setIsLightboxOpen(false)}
             className="absolute top-8 right-8 p-3 bg-white/10 rounded-full text-white/80 hover:bg-white/20 hover:text-white transition-all"
           >
             <X size={32} />
           </button>
           <img 
             src={resultImg} 
             alt="Full Preview" 
             className="max-w-full max-h-full rounded-xl shadow-2xl border border-slate-700"
           />
        </div>
      )}
    </div>
  );
};