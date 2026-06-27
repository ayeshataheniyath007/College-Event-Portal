// ============================================================
// CountdownTimer - Live countdown to event date
// ============================================================

import React, { useState, useEffect } from 'react';

const CountdownTimer = ({ targetDate, size = 'normal' }) => {
  const [timeLeft, setTimeLeft] = useState({});
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    const calculateTime = () => {
      const now = new Date();
      const target = new Date(targetDate);
      const diff = target - now;

      if (diff <= 0) {
        setExpired(true);
        return;
      }

      setTimeLeft({
        days:    Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours:   Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / 1000 / 60) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };

    calculateTime();
    const timer = setInterval(calculateTime, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  if (expired) {
    return (
      <span className="text-red-500 dark:text-red-400 font-medium text-sm">
        🔴 Event Passed
      </span>
    );
  }

  const isSmall = size === 'small';

  const TimeBox = ({ value, label }) => (
    <div className={`flex flex-col items-center ${isSmall ? 'min-w-[36px]' : 'min-w-[50px]'}`}>
      <div className={`bg-indigo-600 dark:bg-indigo-500 text-white rounded-lg font-bold tabular-nums ${
        isSmall ? 'text-sm px-2 py-1' : 'text-lg px-3 py-2'
      }`}>
        {String(value).padStart(2, '0')}
      </div>
      <span className={`text-gray-500 dark:text-gray-400 mt-1 ${isSmall ? 'text-[10px]' : 'text-xs'}`}>
        {label}
      </span>
    </div>
  );

  return (
    <div className="flex items-end gap-1">
      {timeLeft.days > 0 && <TimeBox value={timeLeft.days} label="Days" />}
      {!isSmall && <span className="text-indigo-400 font-bold mb-3">:</span>}
      <TimeBox value={timeLeft.hours} label="Hrs" />
      {!isSmall && <span className="text-indigo-400 font-bold mb-3">:</span>}
      <TimeBox value={timeLeft.minutes} label="Min" />
      {!isSmall && <span className="text-indigo-400 font-bold mb-3">:</span>}
      <TimeBox value={timeLeft.seconds} label="Sec" />
    </div>
  );
};

export default CountdownTimer;
