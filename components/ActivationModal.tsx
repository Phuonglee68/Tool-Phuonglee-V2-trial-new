import React, { useState } from 'react';
import { useLicense } from '../contexts/LicenseContext';
import { X, Lock, CheckCircle2, Phone } from 'lucide-react';

export const ActivationModal: React.FC = () => {
  const { showActivationModal, setShowActivationModal, activate } = useLicense();
  const [inputCode, setInputCode] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  if (!showActivationModal) return null;

  const handleActivate = () => {
    setError('');
    if (activate(inputCode)) {
      setSuccess(true);
      // Close modal after short delay to show success message
      setTimeout(() => {
        setSuccess(false);
        // Modal closed by context inside activate(), strictly handled here just in case logic shifts
      }, 1500);
    } else {
      setError('Mã kích hoạt không hợp lệ. Vui lòng kiểm tra lại hoặc liên hệ 090 680 7938.');
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center px-4">
      <div 
        className="absolute inset-0 bg-black/90 backdrop-blur-md transition-opacity"
        onClick={() => setShowActivationModal(false)}
      ></div>

      <div className="relative bg-[#0f172a] border border-slate-600 rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden animate-fadeIn scale-100 p-8 text-center">
        <button 
          onClick={() => setShowActivationModal(false)}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white transition-colors"
        >
          <X size={24} />
        </button>

        <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-red-500/30">
          <Lock size={40} className="text-red-500" />
        </div>

        <h2 className="text-3xl font-bold text-white mb-4">Thời gian dùng thử đã hết</h2>
        
        <p className="text-slate-300 text-base leading-relaxed mb-8">
          Để tiếp tục sử dụng công cụ <span className="font-bold text-cyan-400">PL – Sáng Tạo Cùng AI</span>, vui lòng liên hệ Zalo / Hotline <span className="font-bold text-white">090 680 7938</span> để mua gói hoặc nhận mã kích hoạt.
        </p>

        <div className="space-y-4">
          <input
            type="text"
            value={inputCode}
            onChange={(e) => setInputCode(e.target.value)}
            placeholder="Nhập mã kích hoạt..."
            className="w-full px-5 py-4 bg-slate-900 border border-slate-700 rounded-xl text-white text-lg focus:outline-none focus:border-cyan-500 text-center tracking-widest uppercase placeholder:normal-case placeholder:tracking-normal"
          />

          {error && (
            <p className="text-red-400 text-sm">{error}</p>
          )}

          {success && (
            <p className="text-green-400 text-sm flex items-center justify-center">
              <CheckCircle2 size={16} className="mr-2" /> Kích hoạt thành công!
            </p>
          )}

          <button 
            onClick={handleActivate}
            className="w-full py-4 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-xl font-bold text-lg shadow-lg shadow-cyan-500/20 transition-all hover:scale-[1.02]"
          >
            Kích hoạt tài khoản
          </button>

          <a 
            href="https://zalo.me/0906807938" 
            target="_blank" 
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center text-slate-400 hover:text-white text-sm mt-4 hover:underline transition-all"
          >
            <Phone size={16} className="mr-2" />
            Chat Zalo 090 680 7938
          </a>
        </div>
      </div>
    </div>
  );
};