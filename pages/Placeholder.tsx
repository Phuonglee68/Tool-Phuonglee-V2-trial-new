import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { AppRoute } from '../types';
import { Construction } from 'lucide-react';

const CONTENT_MAP: Record<string, { title: string; description: string }> = {
  [AppRoute.REMOVE_BG]: {
    title: 'TÁCH ẢNH',
    description: 'Tính năng đang được phát triển. Sắp ra mắt công cụ tách nền sản phẩm tự động.'
  },
  [AppRoute.PRODUCT_SHOT]: {
    title: 'PRODUCT SHOT',
    description: 'Tính năng đang được phát triển.'
  },
  [AppRoute.TRAVEL]: {
    title: 'DU LỊCH ONLINE',
    description: 'Tính năng đang được phát triển. Bạn sẽ có thể ghép mình vào các địa điểm du lịch nổi tiếng.'
  },
  [AppRoute.AVATAR]: {
    title: 'ẢNH ĐẠI DIỆN',
    description: 'Tính năng đang được phát triển. Sắp ra mắt công cụ tạo avatar AI chuyên nghiệp.'
  },
  [AppRoute.TEXT_TO_IMG]: {
    title: 'TẠO ẢNH TỪ CHỮ',
    description: 'Tính năng đang được phát triển. Bạn sẽ nhập prompt và AI tạo ảnh theo mô tả.'
  },
  [AppRoute.EDIT_IMG]: {
    title: 'SỬA ẢNH',
    description: 'Tính năng đang được phát triển. Dự kiến hỗ trợ xóa vật thể, chỉnh màu, làm đẹp…'
  },
  [AppRoute.IMG_PROMPT]: {
    title: 'PROMPT TỪ ẢNH',
    description: 'Tính năng đang được phát triển. AI sẽ phân tích ảnh và gợi ý prompt tự động.'
  },
  [AppRoute.TTS]: {
    title: 'VĂN BẢN THÀNH GIỌNG NÓI',
    description: 'Tính năng đang được phát triển. Bạn sẽ nhập văn bản và nghe giọng đọc AI.'
  }
};

export const Placeholder: React.FC = () => {
  const location = useLocation();
  const content = CONTENT_MAP[location.pathname] || {
    title: 'TÍNH NĂNG MỚI',
    description: 'Đang được phát triển.'
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-[#050b14] text-center p-6 relative overflow-hidden">
       {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-900/10 rounded-full blur-[120px]"></div>
        <div className="absolute top-1/4 right-1/4 w-[300px] h-[300px] bg-cyan-900/10 rounded-full blur-[80px]"></div>
      </div>

      <div className="z-10 max-w-xl w-full bg-slate-900/60 backdrop-blur-lg border border-slate-800 rounded-3xl p-12 flex flex-col items-center shadow-2xl shadow-black/50">
        <div className="w-24 h-24 rounded-full bg-slate-800 flex items-center justify-center mb-8 border border-slate-700 group hover:border-cyan-500/50 transition-colors duration-500">
           <Construction size={40} className="text-slate-500 group-hover:text-cyan-400 transition-colors duration-500" />
        </div>
        
        <h2 className="text-4xl font-bold text-white mb-6 tracking-wide uppercase">{content.title}</h2>
        
        <p className="text-slate-400 text-lg mb-10 font-light leading-relaxed max-w-md mx-auto">
          {content.description}
        </p>
        
        <div className="flex flex-col items-center space-y-4 w-full pt-6 border-t border-slate-800">
          <span className="text-sm text-slate-500">Vui lòng chọn tính năng chính để trải nghiệm</span>
          <Link 
            to={AppRoute.AD_COMPOSE} 
            className="px-8 py-3 bg-cyan-600/10 hover:bg-cyan-600/20 border border-cyan-500/30 text-cyan-400 rounded-full font-semibold transition-all hover:scale-105 hover:shadow-[0_0_20px_rgba(34,211,238,0.2)]"
          >
            Ghép ảnh quảng cáo
          </Link>
        </div>
      </div>
    </div>
  );
};