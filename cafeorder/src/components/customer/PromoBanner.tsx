import React, { useState, useEffect } from 'react';
import { Sparkles, Coffee, Clock, Tag, Image as ImageIcon, Zap } from 'lucide-react';
import { api } from '../../services/api.js';
import { Promo } from '../../types/index.js';

interface PromoBannerProps {
  onSelectPromo?: (promo: { id: string; title: string }) => void;
}

const AnimatedTitle: React.FC<{ text: string; dark?: boolean }> = ({ text, dark = true }) => {
  const [hovered, setHovered] = useState(false);
  const words = text.split(' ').map((word, wi) => ({
    id: `${wi}-${word}`,
    chars: word.split('').map((char, ci) => ({ id: `${ci}-${char}`, char })),
  }));
  const accent = dark ? '#FF6321' : '#059669';
  const glow = dark ? '0 0 12px rgba(255,99,33,0.7)' : '0 0 12px rgba(5,150,105,0.5)';
  return (
    <span
      className="block font-serif font-bold text-base sm:text-lg leading-snug cursor-pointer select-none"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {words.map((word, wi) => (
        <span key={word.id} className="inline-block mr-1">
          {word.chars.map((c, ci) => (
            <span
              key={c.id}
              className="inline-block transition-all"
              style={{
                transitionDelay: hovered ? `${(wi * word.chars.length + ci) * 25}ms` : '0ms',
                transitionDuration: hovered ? '300ms' : '150ms',
                transform: hovered ? 'translateY(-3px)' : 'translateY(0)',
                color: hovered ? accent : 'inherit',
                textShadow: hovered ? glow : 'none',
              }}
            >
              {c.char}
            </span>
          ))}
        </span>
      ))}
    </span>
  );
};

const ShimmerOverlay: React.FC = () => (
  <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl" aria-hidden="true">
    <div
      className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
      style={{
        background: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.07) 50%, transparent 60%)',
        backgroundSize: '200% 100%',
        animation: 'shimmer 1.5s infinite',
      }}
    />
  </div>
);

const isVideoUrl = (value?: string) => {
  if (!value) return false;
  const lower = value.toLowerCase();
  return /\.(mp4|webm|ogg|mov|m4v|avi)(\?|#|$)/.test(lower) || /res\.cloudinary\.com\/[^/]+\/video\/upload\//.test(lower);
};

const CardMedia: React.FC<{ promo: Promo; isDark: boolean }> = ({ promo, isDark }) => {
  const mediaUrl = promo.videoUrl || promo.imageUrl;
  const isVideo = promo.mediaType === 'video' || (!!promo.videoUrl && !promo.imageUrl) || isVideoUrl(mediaUrl);

  if (!mediaUrl) {
    return isDark
      ? <Coffee className="w-8 h-8 text-[#FF6321] group-hover:animate-bounce" />
      : <ImageIcon className="w-7 h-7 text-stone-400" />;
  }
  if (isVideo) {
    return <video src={mediaUrl} className="w-full h-full object-cover" muted playsInline autoPlay loop />;
  }
  return <img src={mediaUrl} alt={promo.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />;
};

const PromoCard: React.FC<{
  promo: Promo;
  promoKey: string;
  onSelectPromo?: (promo: { id: string; title: string }) => void;
}> = ({ promo, promoKey, onSelectPromo }) => {
  const isDark = promo.theme === 'dark';

  return (
    <button
      type="button"
      onClick={() => onSelectPromo?.({ id: promoKey, title: promo.title })}
      className={`group relative overflow-hidden rounded-2xl sm:rounded-3xl p-4 sm:p-5 flex items-center justify-between text-left
        shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer w-full
        ${isDark
          ? 'bg-[#2C1E12] text-white border border-[#3D2C1E] hover:border-[#FF6321]/40'
          : 'bg-white text-[#2C1E12] border border-[#E6E4DD] hover:border-emerald-300'
        }`}
    >
      <ShimmerOverlay />

      <div className="relative z-10 flex-1 min-w-0 pr-3 space-y-1.5">
        {/* Badge */}
        <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold
          ${isDark ? 'bg-[#FF6321] text-white' : 'bg-emerald-100 border border-emerald-200 text-emerald-800'}`}
          style={{ animation: 'badge-bounce 2s ease-in-out infinite' }}
        >
          {isDark
            ? <Sparkles className="w-2.5 h-2.5" style={{ animation: 'spin 3s linear infinite' }} />
            : <Tag className="w-2.5 h-2.5" />
          }
          <span className="truncate max-w-[120px]">{promo.label}</span>
          {!isDark && <Zap className="w-2.5 h-2.5 animate-pulse" />}
        </div>

        {/* Judul animasi per karakter */}
        <AnimatedTitle text={promo.title} dark={isDark} />

        {/* Keterangan */}
        <span className={`text-[11px] sm:text-xs flex items-center gap-1 pt-0.5 truncate
          ${isDark ? 'text-[#BAB4A6]' : 'text-emerald-700 font-semibold'}`}>
          {isDark && <Clock className="w-3 h-3 text-[#FF6321] flex-shrink-0 group-hover:animate-pulse" />}
          <span className="truncate">{promo.subtitle}</span>
        </span>
      </div>

      {/* Gambar / Video */}
      <div className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl sm:rounded-2xl overflow-hidden flex-shrink-0
        flex items-center justify-center transition-all duration-500
        group-hover:scale-110 ${isDark ? 'group-hover:rotate-3' : 'group-hover:-rotate-3'}
        ${isDark ? 'bg-[#3D2C1E] border border-[#523C2A]' : 'bg-stone-100 border border-[#E6E4DD]'}`}
      >
        <CardMedia promo={promo} isDark={isDark} />
        <div className={`absolute inset-0 rounded-xl sm:rounded-2xl ring-0 transition-all duration-300
          ${isDark ? 'group-hover:ring-2 group-hover:ring-[#FF6321]/50' : 'group-hover:ring-2 group-hover:ring-emerald-400/50'}`}
        />
      </div>

      {/* Corner glow */}
      <div
        className="absolute top-0 right-0 w-16 h-16 opacity-0 group-hover:opacity-15 transition-opacity duration-500 pointer-events-none"
        style={{ background: `radial-gradient(circle at top right, ${isDark ? '#FF6321' : '#059669'}, transparent)` }}
      />
    </button>
  );
};

export const PromoBanner: React.FC<PromoBannerProps> = ({ onSelectPromo }) => {
  const [promos, setPromos] = useState<Promo[]>([]);

  useEffect(() => {
    api.getPromos().then((res) => {
      if (res.success) setPromos(res.data.filter((p) => p.isActive));
    }).catch(() => {});
  }, []);

  const promo1 = promos.find((p) => p.id === 1);
  const promo2 = promos.find((p) => p.id === 2);

  if (!promo1 && !promo2) return null;

  return (
    <>
      <style>{`
        @keyframes shimmer {
          0% { background-position: 200% center; }
          100% { background-position: -200% center; }
        }
        @keyframes badge-bounce {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.07); }
        }
      `}</style>

      {/* Mobile: stack vertikal, Desktop: 2 kolom */}
      <div className="flex flex-col sm:grid sm:grid-cols-2 gap-3 sm:gap-4">
        {promo1 && (
          <PromoCard promo={promo1} promoKey="promo-1" onSelectPromo={onSelectPromo} />
        )}
        {promo2 && (
          <PromoCard promo={promo2} promoKey="promo-2" onSelectPromo={onSelectPromo} />
        )}
      </div>
    </>
  );
};
