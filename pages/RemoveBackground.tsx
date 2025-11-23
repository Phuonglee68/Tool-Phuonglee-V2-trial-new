import React, { useState } from 'react';
import { UploadCard } from '../components/UploadCard';
import { UploadedFile } from '../types';
import { isolateProduct } from '../services/geminiService';
import { Sparkles, Download } from 'lucide-react';
import { useLicense } from '../contexts/LicenseContext';

export const RemoveBackground: React.FC = () => {
  const [sourceImg, setSourceImg] = useState<UploadedFile | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultImg, setResultImg] = useState<string | null>(null);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState('tach-san-pham');
  const { status, setShowActivationModal } = useLicense();

  const handleUpload = (file: File) => {
    const url = URL.createObjectURL(file);
    setSourceImg({ id: Math.random().toString(36).substr(2, 9), file, previewUrl: url });
    setResultImg(null); 
  };

  const toggleItem = (item: string) => {
    setSelectedItems(prev =>
      prev.includes(item)
        ? prev.filter(i => i !== item)
        : [...prev, item]
    );
  };

  const handleRemoveBackground = async () => {
    if (status === 'expired') {
      setShowActivationModal(true);
      return;
    }

    if (!sourceImg) return;
    
    if (selectedItems.length === 0) {
        alert("Vui lòng chọn ít nhất một sản phẩm (Áo, Quần hoặc Váy) để tách.");
        return;
    }

    setIsProcessing(true);
    setResultImg(null);
    
    try {
        const result = await isolateProduct(sourceImg.file, selectedItems);
        if (result) {
            setResultImg(result);
        } else {
            alert("Không thể tách ảnh. Vui lòng thử lại.");
        }
    } catch (error) {
        console.error(error);
        alert("Có lỗi xảy ra. Vui lòng kiểm tra API Key.");
    } finally {
        setIsProcessing(false);
    }
  };

  const downloadImage = () => {
    if (!resultImg) return;
    const link = document.createElement('a');
    link.href = resultImg;
    link.download = `removed-bg-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex-1 flex flex-col lg:flex-row overflow-hidden bg-[#050b14]">
      {/* Left Panel: Input (50%) */}
      <div className="w-full lg:w-1/2 flex flex-col gap-6 p-8 bg-[#0f172a] border-r border-slate-800 overflow-y-auto z-10 shadow-2xl">
        
        {/* Info Box */}
        <div className="p-6 rounded-2xl bg-[#0f2042] border border-slate-700/50">
          <h3 className="text-cyan-400 font-bold mb-3 uppercase text-sm tracking-wider">Ứng dụng AI cho phép:</h3>
          <ul className="space-y-2 text-slate-300 text-sm list-disc pl-5 marker:text-white">
             <li>Tách một hoặc nhiều sản phẩm thời trang (quần, áo, váy) từ người mẫu.</li>
             <li>Sử dụng sản phẩm đã tách hoặc tải ảnh lên để mặc lên người mẫu khác.</li>
             <li>Đặt sản phẩm vào không gian trưng bày theo mô tả của bạn.</li>
          </ul>
        </div>

        {/* Tabs */}
        <div className="flex space-x-8 border-b border-slate-700 pb-1 mt-2">
           {[
             { id: 'tach-san-pham', label: 'Tách Sản Phẩm' },
             { id: 'mac-len-mau', label: 'Mặc Lên Mẫu Mới' },
             { id: 'treo-tren-gia', label: 'Treo Trên Giá Kệ' }
           ].map((tab) => (
             <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`pb-3 text-sm font-medium transition-all relative ${
                   activeTab === tab.id ? 'text-cyan-400' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <span className="absolute bottom-0 left-0 w-full h-0.5 bg-cyan-500 shadow-[0_0_8px_#22d3ee]"></span>
                )}
              </button>
           ))}
        </div>

        {/* Upload Section */}
        <div className="space-y-3">
          <h3 className="text-slate-200 text-sm font-medium">Tải ảnh gốc người mẫu (Bắt buộc)</h3>
          <UploadCard 
            title="Tải Ảnh Lên" 
            uploadedFile={sourceImg} 
            onUpload={handleUpload} 
            onRemove={() => {
                setSourceImg(null);
                setResultImg(null);
            }}
          />
        </div>

        {/* Product Selection */}
        <div className="space-y-3">
            <h3 className="text-cyan-400 text-sm font-bold uppercase tracking-wider mb-2">Sản Phẩm Cần Tách (Chọn Một Hoặc Nhiều)</h3>
            <div className="flex space-x-3">
                {['áo', 'quần', 'váy'].map(item => (
                    <button
                        key={item}
                        onClick={() => toggleItem(item)}
                        className={`px-8 py-3 rounded-xl border text-sm font-bold transition-all capitalize flex-1
                            ${selectedItems.includes(item)
                                ? 'bg-cyan-600 border-cyan-400 text-white shadow-[0_0_15px_rgba(34,211,238,0.3)]'
                                : 'bg-[#ffffff05] border-slate-700 text-slate-400 hover:bg-[#ffffff10] hover:border-cyan-500/50 hover:text-cyan-400'
                            }
                        `}
                    >
                        {item}
                    </button>
                ))}
            </div>
        </div>

        {/* Action Button */}
        <div className="pt-4 mt-auto">
           <button
            onClick={handleRemoveBackground}
            disabled={!sourceImg || isProcessing}
            className={`w-full py-4 rounded-2xl font-bold text-lg flex items-center justify-center space-x-2 transition-all duration-300 shadow-lg
              ${!sourceImg || isProcessing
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
                <Sparkles size={20} />
                <span>Tách Sản Phẩm</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Right Panel: Result (50%) */}
      <div className="w-full lg:w-1/2 bg-[#050b14] p-8 overflow-y-auto flex flex-col border-l border-slate-800">
         <div className="z-10 flex-1 flex flex-col w-full h-full">
            <h2 className="text-xl font-bold text-cyan-400 mb-4">
                Kết quả cuối cùng
            </h2>

            <div className="flex-1 border border-dashed border-slate-700 rounded-xl p-4 flex items-center justify-center relative overflow-hidden bg-[#0f172a]/30">
                {resultImg ? (
                    <div className="relative w-full h-full flex items-center justify-center">
                         {/* Checkboard pattern for transparency indication */}
                        <div className="absolute inset-0 z-0 opacity-20 pointer-events-none rounded-lg" 
                             style={{
                                 backgroundImage: 'linear-gradient(45deg, #334155 25%, transparent 25%), linear-gradient(-45deg, #334155 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #334155 75%), linear-gradient(-45deg, transparent 75%, #334155 75%)',
                                 backgroundSize: '20px 20px'
                             }}
                        />
                        <img src={resultImg} alt="Removed Background" className="relative z-10 max-w-full max-h-full object-contain drop-shadow-2xl" />
                        
                        <div className="absolute bottom-6 right-6 flex space-x-4 z-20">
                            <button 
                                onClick={downloadImage}
                                className="p-3 bg-purple-600 text-white rounded-full shadow-lg hover:bg-purple-500 transition-all"
                                title="Tải xuống"
                            >
                                <Download size={24} />
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="text-slate-600 text-sm font-medium">
                        Hình ảnh của bạn sẽ xuất hiện ở đây.
                    </div>
                )}
            </div>
         </div>
      </div>
    </div>
  );
};