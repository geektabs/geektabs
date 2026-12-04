import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';

interface ClockProps {
  language?: string;
  customTextColor?: string;
}

const languageToLocale: Record<string, string> = {
  English: 'en-US',
  Spanish: 'es-ES',
  French: 'fr-FR',
  German: 'de-DE',
  Chinese: 'zh-CN',
  'Chinese Traditional': 'zh-TW',
  Japanese: 'ja-JP',
  Korean: 'ko-KR',
  Italian: 'it-IT',
  Russian: 'ru-RU',
  Luxembourgish: 'lb-LU',
  Dutch: 'nl-NL',
  Swedish: 'sv-SE',
  Finnish: 'fi-FI',
  Hindi: 'hi-IN',
  Norwegian: 'nb-NO',
  Thai: 'th-TH',
  Portuguese: 'pt-PT',
  Vietnamese: 'vi-VN',
  Polish: 'pl-PL',
  Danish: 'da-DK',
  Turkish: 'tr-TR',
  Greek: 'el-GR',
  Belgum: 'nl-BE',
};

export default function Clock({ language = 'English', customTextColor }: ClockProps) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const locale = languageToLocale[language] || 'en-US';
  const timeString = time.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', hour12: false });
  const dateString = time.toLocaleDateString(locale, { weekday: 'long', month: 'long', day: 'numeric' });

  const hasCustom = customTextColor && customTextColor !== 'default';
  const textStyle: React.CSSProperties | undefined = hasCustom
    ? { color: customTextColor, WebkitTextFillColor: customTextColor, background: 'none' }
    : undefined;

  return (
    <motion.div
      initial={{ y: 8, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="text-center select-none"
    >
      <h1 
        className="text-[58px] sm:text-[80px] lg:text-[88px] font-semibold tracking-tight leading-none tabular-nums clock-time-display w-fit mx-auto"
        style={textStyle}
      >
        {timeString}
      </h1>
      <p 
        className="text-sm sm:text-base lg:text-lg font-medium tracking-[0.04em] mt-3 sm:mt-4 clock-date-display w-fit mx-auto"
        style={textStyle}
      >
        {dateString}
      </p>
    </motion.div>
  );
}
