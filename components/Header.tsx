import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { AppRoute } from '../types';
import { useLicense } from '../contexts/LicenseContext';
import { 
  Scissors, 
  Layers, 
  Camera, 
  Plane, 
  User, 
  Type, 
  Edit, 
  Image as ImageIcon, 
  Mic,
  X,
  CreditCard,
  TrendingUp,
  ShoppingCart,
  LogIn,
  CheckCircle2,
  Clock
} from 'lucide-react';

const navItems = [
  { name: 'Tách Ảnh', route: AppRoute.REMOVE_BG, icon: Scissors },
  { name: 'Ghép Ảnh Quảng Cáo', route: AppRoute.AD_COMPOSE, icon: Layers },
  { name: 'Chụp Ảnh Sản Phẩm', route: AppRoute.PRODUCT_SHOT, icon: Camera },
  { name: 'Du Lịch Online', route: AppRoute.TRAVEL, icon: Plane },
  { name: 'Ảnh Đại Diện', route: AppRoute.AVATAR, icon: User },
  { name: 'Tạo Ảnh Từ Chữ', route: AppRoute.TEXT_TO_IMG, icon: Type },
  { name: 'Sửa Ảnh', route: AppRoute.EDIT_IMG, icon: Edit },
  { name: 'Prompt Từ Ảnh', route: AppRoute.IMG_PROMPT, icon: ImageIcon },
  { name: 'Văn Bản Thành Giọng Nói', route: AppRoute.TTS, icon: Mic },
];

type PopupType = 'PRICING' | 'MARKETING' | 'BUY_ACCOUNT' | 'LOGIN' | null;

export const Header: React.FC = () => {
  const [activePopup, setActivePopup] = useState<PopupType>(null);
  const { status, daysLeft } = useLicense();

  const closePopup = () => setActivePopup(null);

  // Zalo Contact Link
  const ZALO_LINK = "https://zalo.me/0906807938";

  return (
    <>
      <header className="flex flex-col bg-[#0f172a]/90 backdrop-blur-md border-b border-slate-700 z-50">
        
        {/* TOP BAR: Branding & Actions */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800/50">
          {/* Branding */}
          <div className="flex items-center">
             <span className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-purple-500 tracking-tighter">
               PL
             </span>
             <span className="ml-3 text-lg font-semibold text-white tracking-wide hidden sm:inline">
               – Sáng Tạo Cùng AI
             </span>

             {/* License Status Badge */}
             <div className="ml-4 px-3 py-1 rounded-full bg-slate-800 border border-slate-700 flex items-center space-x-2">
                {status === 'activated' ? (
                  <>
                    <CheckCircle2 size={14} className="text-green-400" />
                    <span className="text-xs font-bold text-green-400">Đã kích hoạt</span>
                  </>
                ) : status === 'trial' ? (
                  <>
                    <Clock size={14} className="text-yellow-400" />
                    <span className="text-xs font-bold text-yellow-400">Dùng thử: còn {daysLeft} ngày</span>
                  </>
                ) : (
                   <>
                    <Clock size={14} className="text-red-400" />
                    <span className="text-xs font-bold text-red-400">Hết hạn dùng thử</span>
                   </>
                )}
             </div>
          </div>

          {/* Action Buttons (Desktop/Tablet) */}
          <div className="flex items-center space-x-2 sm:space-x-3">
             {/* Bảng Giá - Gradient hồng – tím nhạt */}
             <button 
                onClick={() => setActivePopup('PRICING')}
                className="hidden sm:flex items-center space-x-1 px-3 py-1.5 sm:px-4 sm:py-2 bg-gradient-to-r from-pink-500 to-purple-400 hover:from-pink-400 hover:to-purple-300 text-white rounded-full text-xs sm:text-sm font-bold shadow-lg shadow-pink-500/20 transition-all transform hover:scale-105"
             >
               <CreditCard size={16} />
               <span>Bảng Giá</span>
             </button>
             
             {/* Tiếp Thị - Gradient xanh lá sáng */}
             <button 
                onClick={() => setActivePopup('MARKETING')}
                className="hidden sm:flex items-center space-x-1 px-3 py-1.5 sm:px-4 sm:py-2 bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-300 hover:to-emerald-400 text-white rounded-full text-xs sm:text-sm font-bold shadow-lg shadow-green-500/20 transition-all transform hover:scale-105"
             >
               <TrendingUp size={16} />
               <span>Tiếp Thị</span>
             </button>

             {/* Mua Tài Khoản - Gradient cam – vàng */}
             <button 
                onClick={() => setActivePopup('BUY_ACCOUNT')}
                className="flex items-center space-x-1 px-3 py-1.5 sm:px-4 sm:py-2 bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-400 hover:to-yellow-400 text-white rounded-full text-xs sm:text-sm font-bold shadow-lg shadow-orange-500/20 transition-all transform hover:scale-105"
             >
               <ShoppingCart size={16} />
               <span className="hidden xs:inline">Mua Tài Khoản</span>
             </button>

             {/* Đăng Nhập - Gradient cam đậm hơi đỏ */}
             <button 
                onClick={() => setActivePopup('LOGIN')}
                className="flex items-center space-x-1 px-3 py-1.5 sm:px-4 sm:py-2 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white rounded-full text-xs sm:text-sm font-bold shadow-lg shadow-red-500/20 transition-all transform hover:scale-105"
             >
               <LogIn size={16} />
               <span>Đăng Nhập</span>
             </button>
          </div>
        </div>

        {/* BOTTOM BAR: Navigation */}
        <div className="h-14 flex items-center px-4 overflow-x-auto no-scrollbar">
          <nav className="flex items-center space-x-1 h-full mx-auto sm:mx-0">
            {navItems.map((item) => (
              <NavLink
                key={item.route}
                to={item.route}
                end={item.route === AppRoute.AD_COMPOSE}
                className={({ isActive }) =>
                  `flex items-center space-x-2 px-4 py-1.5 rounded-full whitespace-nowrap transition-all duration-300 text-sm font-medium
                  ${isActive 
                    ? 'bg-blue-600/20 text-cyan-400 border border-cyan-500/50 shadow-[0_0_10px_rgba(34,211,238,0.3)]' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  }`
                }
              >
                <item.icon size={16} />
                <span>{item.name}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      {/* POPUP OVERLAY */}
      {activePopup && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
           <div 
             className="absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
             onClick={closePopup}
           ></div>

           <div className="relative bg-[#0f172a] border border-slate-700 rounded-3xl shadow-2xl max-w-md w-full overflow-hidden animate-fadeIn scale-100 transform transition-all">
              <button 
                onClick={closePopup}
                className="absolute top-4 right-4 p-2 bg-slate-800/50 hover:bg-slate-700 text-slate-400 hover:text-white rounded-full transition-colors z-10"
              >
                <X size={20} />
              </button>

              {/* 1. PRICING POPUP */}
              {activePopup === 'PRICING' && (
                <div className="p-8">
                  <div className="text-center mb-6">
                    <h3 className="text-2xl font-bold text-white">Bảng Giá Dịch Vụ</h3>
                    <p className="text-slate-400 text-sm mt-1">Nâng cấp để mở khóa sức mạnh AI</p>
                  </div>
                  
                  <div className="space-y-3">
                    {/* 1 Month */}
                    <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700 hover:border-cyan-500/50 transition-colors">
                       <div className="flex justify-between items-center mb-1">
                         <span className="font-bold text-white">Gói 1 Tháng</span>
                         <span className="text-cyan-400 font-bold">200,000 VNĐ</span>
                       </div>
                       <p className="text-xs text-slate-400">Sử dụng không giới hạn trong 1 tháng.</p>
                    </div>

                    {/* 3 Months */}
                    <div className="p-4 rounded-xl bg-gradient-to-r from-slate-800 to-slate-800 border border-cyan-500/30 relative overflow-hidden">
                       <div className="absolute top-0 right-0 bg-cyan-600 text-white text-[10px] px-2 py-0.5 rounded-bl-lg font-bold">Phổ biến</div>
                       <div className="flex justify-between items-center mb-1">
                         <span className="font-bold text-white">Gói 3 Tháng</span>
                         <span className="text-cyan-400 font-bold">350,000 VNĐ</span>
                       </div>
                       <p className="text-xs text-slate-300 mb-1">Tặng 1 tháng</p>
                       <p className="text-xs text-slate-400 italic">Tiết kiệm hơn cho nhu cầu sử dụng dài hạn.</p>
                    </div>

                    {/* 1 Year */}
                    <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700 hover:border-purple-500/50 transition-colors">
                       <div className="flex justify-between items-center mb-1">
                         <span className="font-bold text-white">Gói 1 Năm</span>
                         <span className="text-purple-400 font-bold">990,000 VNĐ</span>
                       </div>
                       <p className="text-xs text-slate-300 mb-1">Tặng 3 tháng</p>
                       <p className="text-xs text-slate-400 italic">Giải pháp tối ưu cho người dùng thường xuyên.</p>
                    </div>
                  </div>

                  <div className="mt-6 text-center">
                    <p className="text-slate-300 text-sm mb-3">Để đăng ký, vui lòng liên hệ qua Zalo:</p>
                    <a 
                      href={ZALO_LINK} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-block w-full py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold transition-all hover:scale-[1.02]"
                    >
                      Zalo: 090 680 7938
                    </a>
                  </div>
                </div>
              )}

              {/* 2. MARKETING POPUP */}
              {activePopup === 'MARKETING' && (
                <div className="p-8 text-center">
                   <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                      <TrendingUp size={32} className="text-green-400" />
                   </div>
                   <h3 className="text-2xl font-bold text-white mb-4">Chương trình Tiếp thị Liên kết</h3>
                   <p className="text-slate-300 text-sm leading-relaxed mb-2">
                     Kiếm hoa hồng hấp dẫn bằng cách giới thiệu khách hàng sử dụng phần mềm của chúng tôi.
                   </p>
                   <p className="text-slate-400 text-sm mb-8">
                     Liên hệ Zalo để biết thêm chi tiết về chính sách và quyền lợi.
                   </p>
                   
                   <a 
                      href={ZALO_LINK} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-block w-full py-3 bg-green-600 hover:bg-green-500 text-white rounded-xl font-bold transition-all hover:scale-[1.02]"
                    >
                      Tham gia qua Zalo
                    </a>
                </div>
              )}

              {/* 3. BUY ACCOUNT POPUP */}
              {activePopup === 'BUY_ACCOUNT' && (
                <div className="p-8 text-center">
                   <div className="w-16 h-16 bg-purple-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                      <ShoppingCart size={32} className="text-purple-400" />
                   </div>
                   <h3 className="text-2xl font-bold text-white mb-4">Mua Tài Khoản</h3>
                   <p className="text-slate-300 text-sm leading-relaxed mb-8">
                     Để sử dụng không giới hạn và truy cập tất cả các tính năng cao cấp, vui lòng liên hệ Zalo để mua tài khoản ngay hôm nay.
                   </p>
                   
                   <a 
                      href={ZALO_LINK} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-block w-full py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold transition-all hover:scale-[1.02]"
                    >
                      Chat qua Zalo
                    </a>
                </div>
              )}

              {/* 4. LOGIN POPUP */}
              {activePopup === 'LOGIN' && (
                <div className="p-8">
                  <div className="text-center mb-8">
                    <div className="inline-block mb-2">
                      <span className="text-4xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-purple-500 tracking-tighter">
                        PL
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-white">Đăng nhập</h3>
                    <p className="text-slate-400 text-xs">Truy cập vào tài khoản của bạn</p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1">Tên đăng nhập</label>
                      <input 
                        type="text" 
                        className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-cyan-500 transition-colors"
                        placeholder="Nhập tên đăng nhập"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1">Mật khẩu</label>
                      <input 
                        type="password" 
                        className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-cyan-500 transition-colors"
                        placeholder="Nhập mật khẩu"
                      />
                    </div>

                    <button className="w-full py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-xl font-bold shadow-lg shadow-cyan-500/20 transition-all mt-2">
                      Đăng nhập
                    </button>
                  </div>

                  <div className="mt-6 text-center border-t border-slate-800 pt-4">
                     <p className="text-slate-500 text-xs leading-relaxed">
                       Chưa có tài khoản? Liên hệ quản trị viên qua Zalo <span className="text-cyan-400 font-medium">090 680 7938</span> để được cấp.
                     </p>
                  </div>
                </div>
              )}

           </div>
        </div>
      )}
    </>
  );
};