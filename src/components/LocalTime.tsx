'use client';

import {useState, useEffect} from 'react';
import {profile} from '../data/profile';

const clock = new Intl.DateTimeFormat('en-GB', {timeZone: profile.timezone, hour: '2-digit', minute: '2-digit'});
export function LocalTime() {
  const [time, setTime] = useState('');
  useEffect(() => {
    let timeout: number;
    function tick() {
      setTime(clock.format(new Date()));
      timeout = window.setTimeout(tick, 60000 - (Date.now() % 60000));
    }
    tick();
    return () => clearTimeout(timeout);
  }, []);
  return <span className="time enhanced">{time} MYT</span>;
}
