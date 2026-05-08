import { useState } from 'react';

interface ClickablePanelProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  style?: React.CSSProperties;
  accentColor?: string;
  title?: string;
  subtitle?: string;
  badge?: React.ReactNode;
  noHeader?: boolean;
}

/**
 * Wrapper for chart/widget panels that adds a clickable hover state
 * and optional drill-down indicator when onClick is provided.
 */
export function ClickablePanel({
  children, onClick, className = '', style = {},
  accentColor = '#00D4FF', title, subtitle, badge, noHeader
}: ClickablePanelProps) {
  const [hover, setHover] = useState(false);

  return (
    <div
      className={`rounded-lg transition-all duration-200 ${className}`}
      style={{
        background: '#0D1117',
        border: `1px solid ${hover && onClick ? accentColor + '40' : '#1E2936'}`,
        cursor: onClick ? 'pointer' : 'default',
        boxShadow: hover && onClick ? `0 0 18px ${accentColor}12` : 'none',
        ...style,
      }}
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      {!noHeader && (title || subtitle || badge) && (
        <div className="px-4 pt-4 pb-0 flex items-start justify-between gap-2">
          <div>
            {title && (
              <div className="flex items-center gap-2">
                <h3 className="font-display font-bold text-sm text-white">{title}</h3>
                {onClick && (
                  <span
                    className="text-[9px] font-mono transition-opacity duration-200"
                    style={{ color: accentColor, opacity: hover ? 1 : 0.3 }}
                  >
                    ↗ drill down
                  </span>
                )}
              </div>
            )}
            {subtitle && <p className="text-[10px] font-mono text-[#4A5568] mt-0.5">{subtitle}</p>}
          </div>
          {badge && <div className="shrink-0">{badge}</div>}
        </div>
      )}
      <div className={title || subtitle ? 'p-4 pt-3' : 'p-4'}>
        {children}
      </div>
    </div>
  );
}
