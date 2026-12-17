import React, { useRef } from 'react';
import { Calendar } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { formatDateInput, formatDisplayDate, isTodayDateString } from '../../utils/dateUtils';

interface DateSelectorProps {
  value: string;
  onChange: (dateStr: string) => void;
}

export const DateSelector: React.FC<DateSelectorProps> = ({ value, onChange }) => {
  const { t } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);
  const maxDate = formatDateInput(new Date());
  const label = isTodayDateString(value) ? t('today') : formatDisplayDate(value);

  const handleTriggerClick = () => {
    const input = inputRef.current;
    if (!input) return;
    if (typeof input.showPicker === 'function') {
      try {
        input.showPicker();
        return;
      } catch {
        // Fallback below if showPicker is blocked
      }
    }
    input.focus();
    input.click();
  };

  return (
    <div className="position-relative d-inline-block">
      <button
        type="button"
        className="ks-date-btn position-relative"
        style={{ zIndex: 2 }}
        onClick={handleTriggerClick}
        aria-label="Select date"
      >
        <Calendar size={16} color="#343d46" />
        <span>{label}</span>
      </button>
      <input
        ref={inputRef}
        type="date"
        value={value}
        max={maxDate}
        onChange={(e) => {
          if (e.target.value) {
            onChange(e.target.value);
          }
        }}
        aria-label="Date picker"
        tabIndex={-1}
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
};
