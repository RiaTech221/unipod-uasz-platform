export default function UniPodLogo({ light = false, compact = false }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      {/* Monogramme géométrique professionnel UniPod */}
      <svg
        viewBox="0 0 36 36"
        className="w-9 h-9 shrink-0"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          width="36"
          height="36"
          rx="9"
          fill={light ? '#14B8A6' : '#153E5C'}
        />
        <path
          d="M11 10.5V19.5C11 23.09 13.91 26 17.5 26H18.5C22.09 26 25 23.09 25 19.5V10.5"
          stroke={light ? '#081624' : '#FFFFFF'}
          strokeWidth="3.2"
          strokeLinecap="square"
        />
        <rect
          x="16.2"
          y="10"
          width="3.6"
          height="7.5"
          rx="1"
          fill={light ? '#081624' : '#14B8A6'}
        />
      </svg>

      {!compact && (
        <div className="flex items-baseline gap-1.5 leading-none">
          <span
            className={`font-bold text-[16px] tracking-tight ${
              light ? 'text-white' : 'text-[#081624]'
            }`}
          >
            UniPod
          </span>
          <span
            className={`text-[10px] font-bold tracking-widest uppercase px-1.5 py-0.5 rounded ${
              light
                ? 'bg-white/10 text-teal-300'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            UASZ
          </span>
        </div>
      )}
    </div>
  );
}
