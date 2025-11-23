import React, { useState } from 'react';
import { UploadCard } from '../components/UploadCard';
import { RatioSelector } from '../components/RatioSelector';
import { UploadedFile, GeneratedImage, AspectRatio } from '../types';
import { generateTravelPhotos } from '../services/geminiService';
import { Plane, Download, Maximize2, X, MapPin, Sparkles, Image as ImageIcon } from 'lucide-react';
import { useLicense } from '../contexts/LicenseContext';

const DESTINATIONS = [
  'Paris, Pháp',
  'Tokyo, Nhật Bản',
  'New York, Mỹ',
  'Santorini, Hy Lạp',
  'Đà Lạt, Việt Nam',
  'Hội An, Việt Nam',
  'Maldives',
  'Rome, Ý',
  'London, Anh',
  'Bali, Indonesia'
];

export const Travel: React.FC = () => {
  const [portraitImg, setPortraitImg] = useState<UploadedFile | null>(null);
  const [ratio, setRatio] = useState<AspectRatio>(AspectRatio.SQUARE);
  const [extraDesc, setExtraDesc] = useState('');
  const [destination, setDestination] = useState('');
  const [customDestination, setCustomDestination] = useState('');
  const [isCustomDest, setIsCustomDest] = useState(false);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);
  const { status, setShowActivationModal } = useLicense();

  const handleUpload = (file: File) => {
    const url = URL.createObjectURL(file);
    setPortraitImg({ id: Math.random().toString(36).substr(2, 9), file, previewUrl: url });
  };

  const handleDestinationChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    if (value === 'custom') {
      setIsCustomDest(true);
      setDestination('');
    } else {
      setIsCustomDest(false);
      setDestination(value);
    }
  };

  const handleGenerate = async () => {
    if (status === 'expired') {
      setShowActivationModal(true);
      return;
    }

    if (!portraitImg) {
      alert("Vui lòng tải ảnh chân dung trước.");
      return;
    }

    const finalDestination = isCustomDest ? customDestination : destination;

    if (!finalDestination.trim()) {
      alert("Vui lòng chọn hoặc nhập điểm đến.");
      return;
    }

    setIsGenerating(true);
    setGeneratedImages([]);

    try {
      const images = await generateTravelPhotos(
        portraitImg.file,
        finalDestination,
        extraDesc,
        ratio
      );

      const newImages = images.map(url => ({
        id: Math.random().toString(36).substr(2, 9),
        url
      }));

      setGeneratedImages(newImages);
    } catch (error) {
      console.error(error);
      alert("Có lỗi xảy ra khi tạo ảnh. Vui lòng kiểm tra API Key hoặc thử lại.");
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadImage = (url: string, id: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = `travel-photo-${id}.png`;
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
            Du Lịch Online
          </h1>
          <p className="text-slate-400 text-base mt-2">
            Chọn một điểm đến và để AI đưa bạn tới đó qua một bức ảnh!
          </p>
        </div>

        {/* 1. Upload Section */}
        <div className="space-y-4">
          <h3 className="text-cyan-400 text-sm font-bold uppercase tracking-wider mb-3">1. Tải ảnh của bạn</h3>
          <UploadCard 
            title="Tải Ảnh Chân Dung" 
            uploadedFile={portraitImg} 
            onUpload={handleUpload} 
            onRemove={() => setPortraitImg(null)}
          />
        </div>

        {/* 2. Destination */}
        <div className="space-y-3">
           <h3 className="text-cyan-400 text-sm font-bold uppercase tracking-wider mb-2">2. Chọn hoặc Nhập Điểm đến</h3>
           <div className="relative">
             <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
               <MapPin size={18} className="text-slate-400" />
             </div>
             <select 
                value={isCustomDest ? 'custom' : destination}
                onChange={handleDestinationChange}
                className="w-full pl-12 pr-4 py-4 bg-[#ffffff08] border border-[#ffffff20] rounded-2xl text-base text-white focus:outline-none focus:border-cyan-500 appearance-none cursor-pointer"
             >
                <option value="" disabled>-- Chọn một điểm đến --</option>
                {DESTINATIONS.map(dest => (
                  <option key={dest} value={dest}>{dest}</option>
                ))}
                <option value="custom">Điểm đến khác (Nhập tay)...</option>
             </select>
           </div>

           {isCustomDest && (
             <input
               type="text"
               value={customDestination}
               onChange={(e) => setCustomDestination(e.target.value)}
               placeholder="Nhập tên địa điểm bạn muốn đến..."
               className="w-full px-4 py-4 bg-[#ffffff08] border border-[#ffffff20] rounded-2xl text-base text-white focus:outline-none focus:border-cyan-500 animate-fadeIn mt-3"
               autoFocus
             />
           )}
        </div>

        {/* 3. Ratio Section */}
        <div className="space-y-3">
          <h3 className="text-cyan-400 text-sm font-bold uppercase tracking-wider mb-2">3. Chọn tỉ lệ</h3>
          <RatioSelector selectedRatio={ratio} onChange={setRatio} />
        </div>

        {/* 4. Extra Description */}
        <div className="space-y-3">
           <h3 className="text-cyan-400 text-sm font-bold uppercase tracking-wider mb-2">4. Thêm mô tả (Tùy chọn)</h3>
           <textarea
            className="w-full h-24 bg-[#ffffff08] border border-[#ffffff20] rounded-2xl p-4 text-base text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all resize-none"
            placeholder="Ví dụ: 'mặc một bộ váy màu đỏ', 'thêm tuyết rơi', 'vào ban đêm'..."
            value={extraDesc}
            onChange={(e) => setExtraDesc(e.target.value)}
           />
        </div>

        {/* 5. Action Button */}
        <div className="pt-4 pb-6 mt-auto">
          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className={`w-full py-4 rounded-2xl font-bold text-lg flex items-center justify-center space-x-2 transition-all duration-300 shadow-lg
              ${isGenerating || !portraitImg || (!destination && !customDestination)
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
                <Plane size={20} />
                <span>Tạo 2 Ảnh Du Lịch</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Right Panel: Preview (50%) */}
      <div className="w-full lg:w-1/2 bg-[#050b14] p-8 overflow-y-auto flex flex-col relative">
         {/* Background decoration */}
         <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
            <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-blue-900/15 rounded-full blur-[120px]"></div>
            <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-purple-900/10 rounded-full blur-[100px]"></div>
         </div>

        <div className="z-10 flex-1 flex flex-col w-full h-full">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
            <span className="w-2 h-8 bg-gradient-to-b from-cyan-400 to-purple-500 rounded-full mr-3 shadow-[0_0_15px_rgba(34,211,238,0.5)]"></span>
            Kết Quả
          </h2>

          <div className="flex-1 min-h-[500px] bg-[#ffffff05] border border-[#ffffff10] rounded-3xl p-6 backdrop-blur-sm flex flex-col">
            {generatedImages.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 h-full overflow-y-auto pr-2 custom-scrollbar">
                {generatedImages.map((img) => (
                  <div key={img.id} className="group relative rounded-2xl overflow-hidden border border-slate-700/50 shadow-2xl transition-all hover:border-cyan-500/30">
                     <img 
                      src={img.url} 
                      alt="Generated Travel Photo" 
                      className="w-full h-auto object-cover"
                     />
                     
                     {/* Hover Overlay Actions */}
                     <div className="absolute inset-0 bg-black/40 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100 space-x-4 backdrop-blur-[2px]">
                        <button 
                          onClick={() => setLightboxImg(img.url)}
                          className="p-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-white hover:bg-white/20 hover:scale-110 transition-all"
                          title="Xem lớn"
                        >
                          <Maximize2 size={24} />
                        </button>
                        <button 
                          onClick={() => downloadImage(img.url, img.id)}
                          className="p-4 bg-cyan-500 rounded-full text-white hover:bg-cyan-400 hover:scale-110 transition-all shadow-lg shadow-cyan-500/30"
                          title="Tải xuống"
                        >
                          <Download size={24} />
                        </button>
                     </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-500">
                 <div className="w-28 h-28 rounded-full bg-[#ffffff05] flex items-center justify-center mb-6 border border-dashed border-slate-700">
                    <ImageIcon size={48} className="text-slate-600" />
                 </div>
                 <p className="text-xl font-medium text-slate-300">Ảnh du lịch sẽ xuất hiện ở đây</p>
                 <p className="text-sm text-slate-500 mt-2">Hãy tải ảnh và chọn địa điểm để bắt đầu hành trình!</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Lightbox */}
      {lightboxImg && (
        <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl flex items-center justify-center p-8">
           <button 
             onClick={() => setLightboxImg(null)}
             className="absolute top-8 right-8 p-3 bg-white/10 rounded-full text-white/80 hover:bg-white/20 hover:text-white transition-all"
           >
             <X size={32} />
           </button>
           <img 
             src={lightboxImg} 
             alt="Full Preview" 
             className="max-w-full max-h-full rounded-xl shadow-2xl border border-slate-700"
           />
        </div>
      )}
    </div>
  );
};