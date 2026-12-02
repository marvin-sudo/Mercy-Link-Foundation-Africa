import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  computeCountdown,
  getEventStartMs,
  pad2,
  parseDateParts
} from '../utils/eventCountdown';
import {
  Calendar,
  Clock,
  MapPin,
  Timer,
  ChevronLeft,
  ChevronRight,
  ArrowRight
} from 'lucide-react';

export const HomeEventCountdown: React.FC = () => {
  const { events, navigateTo } = useApp();
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  // Live 1-second automatic countdown tick
  useEffect(() => {
    const ticker = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => clearInterval(ticker);
  }, []);

  // Active upcoming/ongoing events sorted chronologically
  const upcomingEvents = useMemo(() => {
    return [...events]
      .filter((evt) => {
        const cd = computeCountdown(evt, nowMs);
        return cd.phase === 'upcoming' || cd.phase === 'ongoing';
      })
      .sort((a, b) => getEventStartMs(a) - getEventStartMs(b));
  }, [events, nowMs]);

  // Keep index valid if events count changes
  const safeIndex = upcomingEvents.length > 0 ? activeIndex % upcomingEvents.length : 0;

  // Automatically cycle through each event one at a time every 6 seconds (unless paused on hover)
  useEffect(() => {
    if (upcomingEvents.length <= 1 || isPaused) return;
    const rotator = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % upcomingEvents.length);
    }, 6000);
    return () => clearInterval(rotator);
  }, [upcomingEvents.length, isPaused]);

  if (upcomingEvents.length === 0) return null;

  const currentEvent = upcomingEvents[safeIndex];
  const countdown = computeCountdown(currentEvent, nowMs);
  const { year, month, day } = parseDateParts(currentEvent.date);
  const monthShort = new Date(year, month - 1, 1)
    .toLocaleString('en-US', { month: 'short' })
    .toUpperCase();
  const endDay = currentEvent.endDate ? parseDateParts(currentEvent.endDate).day : null;

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + upcomingEvents.length) % upcomingEvents.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % upcomingEvents.length);
  };

  return (
    <section
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="reveal-up relative overflow-hidden rounded-3xl bg-[#000a37] text-white shadow-xl border border-white/10 p-5 sm:p-7 lg:p-8">
        {/* Decorative warm glow */}
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#ef5a20]/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-white/5 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Left: Current Event Spotlight (One at a time) */}
          <div className="flex items-start gap-4 sm:gap-5 flex-1 min-w-0">
            {/* Date Badge */}
            <div className="w-16 h-18 sm:w-20 sm:h-20 rounded-2xl bg-white text-[#000a37] border-2 border-[#ef5a20] shadow-md flex flex-col items-center justify-center shrink-0 px-1">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#ef5a20] leading-none">
                {monthShort}
              </span>
              <span className="font-['Playfair_Display'] font-black text-xl sm:text-2xl text-[#000a37] leading-tight">
                {endDay ? `${day}–${endDay}` : day}
              </span>
              <span className="text-[9px] font-bold text-stone-500 leading-none">
                {year}
              </span>
            </div>

            {/* Event Details */}
            <div className="space-y-1.5 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider">
                <span className="inline-flex items-center gap-1.5 text-[#ef5a20]">
                  <Timer className="w-3.5 h-3.5" />
                  <span>
                    Upcoming Event {safeIndex + 1} of {upcomingEvents.length}
                  </span>
                </span>
                <span className="text-white/30" aria-hidden="true">·</span>
                <span className="text-white/75">{currentEvent.category}</span>
                <span className="text-white/30 hidden sm:inline" aria-hidden="true">·</span>
                <span className="text-emerald-300 hidden sm:inline">EAT (UTC+3)</span>
              </div>

              <h3 className="font-['Playfair_Display'] font-bold text-lg sm:text-xl lg:text-2xl text-white leading-snug">
                {currentEvent.title}
              </h3>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-300 pt-0.5">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#ef5a20] shrink-0" />
                  <span>{currentEvent.dateLabel || currentEvent.date}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#ef5a20] shrink-0" />
                  <span>{currentEvent.time}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#ef5a20] shrink-0" />
                  <span>{currentEvent.location}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Right: Live 4-Unit Automatic Countdown + Navigation Controls */}
          <div className="flex flex-col items-stretch sm:items-end gap-3.5 shrink-0">
            {countdown.phase === 'ongoing' ? (
              <div className="px-6 py-3.5 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-center">
                <span className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-emerald-300">
                  Happening Now · EAT
                </span>
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-2 sm:gap-2.5">
                {[
                  { label: 'Days', value: countdown.days },
                  { label: 'Hours', value: countdown.hours },
                  { label: 'Mins', value: countdown.minutes },
                  { label: 'Secs', value: countdown.seconds }
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="bg-white/10 backdrop-blur-xs border border-white/15 rounded-2xl px-2.5 py-2 sm:px-3.5 sm:py-2.5 text-center min-w-[58px] sm:min-w-[68px]"
                  >
                    <div className="font-['Manrope'] font-extrabold text-lg sm:text-2xl text-white tabular-nums leading-none">
                      {pad2(unit.value)}
                    </div>
                    <div className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#ef5a20] mt-1">
                      {unit.label}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* One-at-a-Time Controls & View Events CTA */}
            <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3">
              {upcomingEvents.length > 1 && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="w-7 h-7 rounded-full bg-white/10 hover:bg-[#ef5a20] text-white flex items-center justify-center transition-colors cursor-pointer"
                    aria-label="Previous upcoming event"
                    title="Previous Event"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <div className="flex items-center gap-1 px-1">
                    {upcomingEvents.map((evt, idx) => (
                      <button
                        key={evt.id}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${
                          idx === safeIndex
                            ? 'w-5 bg-[#ef5a20]'
                            : 'w-1.5 bg-white/30 hover:bg-white/60'
                        }`}
                        aria-label={`Show countdown for ${evt.title}`}
                        title={evt.title}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleNext}
                    className="w-7 h-7 rounded-full bg-white/10 hover:bg-[#ef5a20] text-white flex items-center justify-center transition-colors cursor-pointer"
                    aria-label="Next upcoming event"
                    title="Next Event"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => navigateTo('events')}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#ef5a20] hover:bg-[#d94a14] text-white text-xs font-bold transition-colors shadow-sm cursor-pointer"
              >
                <span>All Events</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
