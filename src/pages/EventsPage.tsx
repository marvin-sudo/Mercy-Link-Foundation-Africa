import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { EventItem } from '../types';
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
  CheckCircle2,
  ArrowRight,
  Search,
  X,
  Timer
} from 'lucide-react';

export const EventsPage: React.FC = () => {
  const { events, navigateTo, openDonationModal, addEnquiry } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedEventForModal, setSelectedEventForModal] = useState<EventItem | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  // Automatic 1-second live countdown ticker
  useEffect(() => {
    const interval = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Quick RSVP / Enquiry Form inside modal
  const [rsvpName, setRsvpName] = useState('');
  const [rsvpEmail, setRsvpEmail] = useState('');
  const [rsvpPhone, setRsvpPhone] = useState('');
  const [rsvpNotes, setRsvpNotes] = useState('');
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);

  // Filter categories aligned with upcoming ministries
  const categories = [
    { id: 'all', label: 'All Events' },
    { id: 'upcoming', label: 'Upcoming Only' },
    { id: 'leadership', label: 'Leadership & Pastors' },
    { id: 'prisons', label: 'Prisons Ministry' },
    { id: 'children', label: 'Children & Youth' },
    { id: 'fellowship', label: 'Fellowship' }
  ];

  // Chronologically ordered active/upcoming events for sequential countdown order
  const chronologicalAllEvents = useMemo(() => {
    return [...events].sort((a, b) => {
      const aCd = computeCountdown(a, nowMs);
      const bCd = computeCountdown(b, nowMs);
      const aCompleted = aCd.phase === 'completed';
      const bCompleted = bCd.phase === 'completed';
      if (aCompleted !== bCompleted) return aCompleted ? 1 : -1;
      return getEventStartMs(a) - getEventStartMs(b);
    });
  }, [events, nowMs]);

  const upcomingSequence = useMemo(() => {
    return chronologicalAllEvents.filter((evt) => {
      const cd = computeCountdown(evt, nowMs);
      return cd.phase === 'upcoming' || cd.phase === 'ongoing';
    });
  }, [chronologicalAllEvents, nowMs]);

  const sequenceIndexMap = useMemo(() => {
    const map = new Map<string, number>();
    upcomingSequence.forEach((evt, idx) => {
      map.set(evt.id, idx + 1);
    });
    return map;
  }, [upcomingSequence]);

  const filteredEvents = useMemo(() => {
    return chronologicalAllEvents.filter((evt) => {
      const matchesSearch =
        evt.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        evt.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        evt.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (evt.dateLabel || '').toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      const cd = computeCountdown(evt, nowMs);
      if (selectedCategory === 'all') return true;
      if (selectedCategory === 'upcoming') return cd.phase === 'upcoming' || cd.phase === 'ongoing';
      if (selectedCategory === 'leadership')
        return evt.category.toLowerCase().includes('leadership') || evt.category.toLowerCase().includes('pastor') || evt.category.toLowerCase().includes('church');
      if (selectedCategory === 'prisons')
        return evt.category.toLowerCase().includes('prison');
      if (selectedCategory === 'children')
        return evt.category.toLowerCase().includes('child') || evt.category.toLowerCase().includes('youth');
      if (selectedCategory === 'fellowship')
        return evt.category.toLowerCase().includes('fellowship');

      return true;
    });
  }, [chronologicalAllEvents, searchQuery, selectedCategory, nowMs]);

  // Group filtered events by Month Year (e.g., "DECEMBER 2026", "JANUARY 2027") in chronological order
  const groupedByMonth = useMemo(() => {
    const groups: { monthKey: string; label: string; items: EventItem[] }[] = [];
    filteredEvents.forEach((evt) => {
      const { year, month } = parseDateParts(evt.date);
      const monthKey = `${year}-${String(month).padStart(2, '0')}`;
      const label = new Date(year, month - 1, 1)
        .toLocaleString('en-US', { month: 'long', year: 'numeric' })
        .toUpperCase();

      const existing = groups.find((g) => g.monthKey === monthKey);
      if (existing) {
        existing.items.push(evt);
      } else {
        groups.push({ monthKey, label, items: [evt] });
      }
    });
    return groups;
  }, [filteredEvents]);

  const nextUpEvent = upcomingSequence[0] || null;
  const nextUpCountdown = nextUpEvent ? computeCountdown(nextUpEvent, nowMs) : null;

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpName || !rsvpEmail || !selectedEventForModal) return;
    setRsvpSubmitting(true);
    try {
      await addEnquiry({
        type: 'program',
        fullName: rsvpName,
        email: rsvpEmail,
        phone: rsvpPhone,
        programInterest: `Event Registration: ${selectedEventForModal.title}`,
        message: `RSVP for ${selectedEventForModal.title} on ${selectedEventForModal.dateLabel || selectedEventForModal.date} at ${selectedEventForModal.location}. Notes: ${rsvpNotes}`
      });
      setRsvpSubmitted(true);
      setTimeout(() => {
        setRsvpSubmitted(false);
        setSelectedEventForModal(null);
        setRsvpName('');
        setRsvpEmail('');
        setRsvpPhone('');
        setRsvpNotes('');
      }, 2500);
    } finally {
      setRsvpSubmitting(false);
    }
  };

  const generateGoogleCalendarUrl = (evt: EventItem) => {
    const title = encodeURIComponent(evt.title);
    const details = encodeURIComponent(`${evt.description}\n\nTime: ${evt.time}\nContact: ${evt.contactPerson || 'mercylinkadm@gmail.com'}`);
    const location = encodeURIComponent(evt.location);
    const startFormatted = evt.date.replace(/-/g, '');
    const endBase = parseDateParts(evt.endDate || evt.date);
    const nextDay = new Date(endBase.year, endBase.month - 1, endBase.day + 1);
    const endFormatted = `${nextDay.getFullYear()}${pad2(nextDay.getMonth() + 1)}${pad2(nextDay.getDate())}`;
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&location=${location}&dates=${startFormatted}/${endFormatted}`;
  };

  return (
    <div className="space-y-10 sm:space-y-14 pb-20">
      {/* 1. Hero Section - Full Width with Background Image & 50% Transparent Navy Blue Overlay */}
      <section className="reveal-up w-full relative overflow-hidden bg-[#000a37] text-white min-h-[260px] sm:min-h-[320px] lg:min-h-[360px] flex items-end py-12 sm:py-16 lg:py-20 px-4 sm:px-8 lg:px-12 xl:px-16 shadow-md border-b border-white/10">
        <div className="absolute inset-0 z-0">
          <img
            src="https://i.postimg.cc/NG1P5mYp/Whats-App-Image-2026-12-02-at-7-53-11-PM-(1).jpg"
            alt="Mercy Link Foundation Africa Gatherings and Conferences"
            className="reveal-image absolute inset-0 w-full h-full object-cover object-center scale-105"
            referrerPolicy="no-referrer"
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1920&q=80';
            }}
          />
          {/* 50% Opacity Transparent Navy Blue Overlay (#000a37) */}
          <div className="absolute inset-0 bg-[#000a37]/50" />
        </div>

        <div className="relative z-10 w-full max-w-7xl mx-auto drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#ef5a20]">
            <Calendar className="w-4 h-4 text-[#ef5a20]" />
            <span>Ministry Calendar &amp; Gatherings</span>
            <span aria-hidden="true">·</span>
            <span>Dec 2026 – Jan 2027</span>
          </div>

          <h1 className="font-['Playfair_Display'] font-extrabold text-2xl sm:text-4xl lg:text-5xl text-white tracking-tight leading-tight">
            Upcoming Events &amp; Live Countdown
          </h1>

          <p className="text-xs sm:text-sm text-stone-200 max-w-2xl leading-relaxed font-['Plus_Jakarta_Sans']">
            Track every upcoming Mercy Link Foundation Africa training, prison outreach, fellowship, and retreat in chronological order with live automatic countdowns to each event.
          </p>
        </div>
      </section>

      {/* 2. Sequential Automatic Countdown Spotlight */}
      {nextUpEvent && nextUpCountdown && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="reveal-up bg-[#000a37] text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-white/10 overflow-hidden relative">
            <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-[#ef5a20]/15 blur-3xl pointer-events-none" />
            <div className="relative z-10 space-y-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                  <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-[#ef5a20]">
                    <Timer className="w-3.5 h-3.5 text-[#ef5a20]" />
                    <span>
                      {nextUpCountdown.phase === 'ongoing'
                        ? 'Happening Now · Event #1'
                        : 'Next Upcoming Event · #1 in Schedule'}
                    </span>
                  </div>
                  <h2 className="font-['Playfair_Display'] font-bold text-xl sm:text-2xl lg:text-3xl text-white leading-snug">
                    {nextUpEvent.title}
                  </h2>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-stone-300">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#ef5a20]" />
                      <span>{nextUpEvent.dateLabel || nextUpEvent.date}</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#ef5a20]" />
                      <span>{nextUpEvent.time}</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#ef5a20]" />
                      <span>{nextUpEvent.location}</span>
                    </span>
                  </div>
                </div>

                {/* Live 4-Unit Automatic Countdown */}
                <div className="shrink-0">
                  {nextUpCountdown.phase === 'ongoing' ? (
                    <div className="px-6 py-4 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-center">
                      <span className="text-sm font-extrabold uppercase tracking-wider text-emerald-300">
                        Ongoing Today
                      </span>
                    </div>
                  ) : (
                    <div className="grid grid-cols-4 gap-2 sm:gap-3">
                      {[
                        { label: 'Days', value: nextUpCountdown.days },
                        { label: 'Hours', value: nextUpCountdown.hours },
                        { label: 'Mins', value: nextUpCountdown.minutes },
                        { label: 'Secs', value: nextUpCountdown.seconds }
                      ].map((unit) => (
                        <div
                          key={unit.label}
                          className="bg-white/10 backdrop-blur-xs border border-white/15 rounded-2xl px-3 py-2.5 sm:px-4 sm:py-3 text-center min-w-[64px] sm:min-w-[76px]"
                        >
                          <div className="font-['Manrope'] font-extrabold text-xl sm:text-2xl text-white tabular-nums leading-none">
                            {pad2(unit.value)}
                          </div>
                          <div className="text-[10px] font-bold uppercase tracking-wider text-[#ef5a20] mt-1">
                            {unit.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

            </div>
          </div>
        </section>
      )}

      {/* 3. Search & Filter Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="reveal-up bg-white p-4 sm:p-5 rounded-3xl border border-stone-200/90 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search events by title, district, prison, or month..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-stone-50 border border-stone-200 text-xs sm:text-sm text-[#000a37] focus:outline-none focus:border-[#ef5a20] transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-[#000a37] text-white shadow-xs'
                    : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Chronological Month-Grouped Event Cards Grid with Individual Automatic Countdowns */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {groupedByMonth.length === 0 ? (
          <div className="reveal-up bg-white rounded-3xl border border-stone-200 p-12 text-center space-y-3">
            <Calendar className="w-12 h-12 text-stone-300 mx-auto" />
            <h3 className="font-['Manrope'] font-bold text-lg text-[#000a37]">No events found</h3>
            <p className="text-xs text-stone-500 max-w-sm mx-auto">
              We couldn't find any events matching your search criteria. Try selecting another category or clearing your search.
            </p>
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
              }}
              className="mt-2 px-4 py-2 rounded-full bg-[#ef5a20] text-white text-xs font-bold hover:bg-[#d94a14] transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          groupedByMonth.map((group) => (
            <div key={group.monthKey} className="space-y-6">
              {/* Month Divider Header */}
              <div className="flex items-center gap-4">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#000a37] text-white text-xs font-extrabold tracking-widest uppercase shadow-xs">
                  <Calendar className="w-3.5 h-3.5 text-[#ef5a20]" />
                  <span>{group.label}</span>
                </div>
                <div className="h-px flex-1 bg-stone-200" />
                <span className="text-xs font-semibold text-stone-500">
                  {group.items.length} {group.items.length === 1 ? 'Event' : 'Events'}
                </span>
              </div>

              {/* Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 stagger-group">
                {group.items.map((evt) => {
                  const { year, month, day } = parseDateParts(evt.date);
                  const startDateObj = new Date(year, month - 1, day);
                  const monthShort = startDateObj
                    .toLocaleString('en-US', { month: 'short' })
                    .toUpperCase();
                  const startWeekday = startDateObj
                    .toLocaleString('en-US', { weekday: 'short' })
                    .toUpperCase();
                  const endParts = evt.endDate ? parseDateParts(evt.endDate) : null;
                  const endDay = endParts ? endParts.day : null;
                  const endWeekday = endParts
                    ? new Date(endParts.year, endParts.month - 1, endParts.day)
                        .toLocaleString('en-US', { weekday: 'short' })
                        .toUpperCase()
                    : null;

                  const cd = computeCountdown(evt, nowMs);
                  const seqNum = sequenceIndexMap.get(evt.id);

                  const fallbackImage =
                    evt.imageUrl ||
                    'https://i.postimg.cc/fLPM0pCF/Whats-App-Image-2026-10-22-at-5-04-22-PM-(1).jpg';

                  const formattedFallbackDate = startDateObj.toLocaleDateString('en-US', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  });

                  return (
                    <div
                      key={evt.id}
                      className="reveal-up interactive-card bg-white charity-image-shape border border-stone-200/90 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
                    >
                      <div>
                        {/* Event Visual Image Representation */}
                        <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-stone-100">
                          <img
                            src={fallbackImage}
                            alt={evt.title}
                            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src =
                                'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=800&q=80';
                            }}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#000a37]/80 via-[#000a37]/20 to-transparent pointer-events-none" />

                          {/* Top Sequential & Status Badges */}
                          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                            {seqNum ? (
                              <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-[#000a37]/90 text-white shadow-sm backdrop-blur-xs">
                                {seqNum === 1 ? 'Up Next · #1' : `Event #${seqNum}`}
                              </span>
                            ) : (
                              <span />
                            )}
                            <span
                              className={`text-[10px] font-bold px-2.5 py-1 rounded-full shadow-sm backdrop-blur-xs ${
                                cd.phase === 'ongoing'
                                  ? 'bg-amber-400 text-[#000a37]'
                                  : cd.phase === 'upcoming'
                                  ? 'bg-emerald-500 text-white'
                                  : 'bg-stone-700/90 text-white'
                              }`}
                            >
                              {cd.phase === 'ongoing'
                                ? 'Happening Now'
                                : cd.phase === 'upcoming'
                                ? 'Upcoming'
                                : 'Completed'}
                            </span>
                          </div>

                          {/* Bottom Category Label on Image */}
                          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2">
                            <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-200 drop-shadow-xs">
                              {evt.category}
                            </span>
                            {endDay && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white/15 text-white backdrop-blur-xs border border-white/20">
                                2-Day Event
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="p-6 space-y-4">
                          {/* Two-Tone Editorial Calendar Leaf + Title */}
                          <div className="flex items-start gap-4">
                            <div className="w-[74px] rounded-2xl bg-white border border-stone-200/90 shadow-sm overflow-hidden shrink-0 text-center group-hover:border-[#ef5a20]/60 transition-colors">
                              <div className="bg-[#ef5a20] text-white py-1 px-1 text-[10px] font-extrabold uppercase tracking-wider leading-none">
                                {monthShort} {year}
                              </div>
                              <div className="py-2 px-1 bg-[#FAF9F6] flex flex-col items-center justify-center">
                                <span
                                  className={`font-['Playfair_Display'] font-black text-[#000a37] tabular-nums leading-none whitespace-nowrap ${
                                    endDay ? 'text-lg sm:text-xl tracking-tight' : 'text-2xl'
                                  }`}
                                >
                                  {endDay ? `${day}–${endDay}` : pad2(day)}
                                </span>
                                <span className="text-[9px] font-extrabold uppercase tracking-wider text-stone-500 mt-1 leading-none whitespace-nowrap">
                                  {endWeekday ? `${startWeekday}–${endWeekday}` : startWeekday}
                                </span>
                              </div>
                            </div>

                            <div className="min-w-0 flex-1 pt-0.5">
                              <h3 className="font-['Manrope'] font-bold text-base sm:text-lg text-[#000a37] group-hover:text-[#ef5a20] transition-colors leading-snug">
                                {evt.title}
                              </h3>
                            </div>
                          </div>

                          {/* Structured Date, Time & Venue Card */}
                          <div className="bg-[#FAF9F6] border border-stone-200/80 rounded-2xl p-3.5 space-y-2.5 text-xs">
                            <div className="flex items-start gap-2.5">
                              <Calendar className="w-3.5 h-3.5 text-[#ef5a20] shrink-0 mt-0.5" />
                              <div className="min-w-0">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block leading-none mb-0.5">
                                  Date
                                </span>
                                <span className="font-bold text-[#000a37] leading-snug block">
                                  {evt.dateLabel || formattedFallbackDate}
                                </span>
                              </div>
                            </div>

                            <div className="h-px bg-stone-200/70" />

                            <div className="grid grid-cols-1 gap-2">
                              <div className="flex items-start gap-2.5">
                                <Clock className="w-3.5 h-3.5 text-[#ef5a20] shrink-0 mt-0.5" />
                                <span className="font-medium text-stone-700 leading-snug">
                                  {evt.time}
                                </span>
                              </div>
                              <div className="flex items-start gap-2.5">
                                <MapPin className="w-3.5 h-3.5 text-[#000a37] shrink-0 mt-0.5" />
                                <span className="font-medium text-stone-700 leading-snug">
                                  {evt.location}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Description */}
                          <p className="text-xs text-stone-600 line-clamp-3 leading-relaxed">
                            {evt.description}
                          </p>

                          {evt.contactPerson && (
                            <p className="text-[11px] text-stone-500 font-medium">
                              <strong className="text-stone-700">Contact:</strong> {evt.contactPerson}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Action Strip */}
                      <div className="p-6 pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2">
                        <button
                          onClick={() => setSelectedEventForModal(evt)}
                          className="px-4 py-2 rounded-full bg-[#000a37] hover:bg-[#000a37]/90 text-white text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1"
                        >
                          <span>Register / RSVP</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>

                        <div className="flex items-center gap-1.5">
                          <a
                            href={generateGoogleCalendarUrl(evt)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 rounded-lg border border-stone-200 text-stone-600 hover:text-[#ef5a20] hover:bg-stone-50 transition-colors"
                            title="Add to Google Calendar"
                          >
                            <Calendar className="w-3.5 h-3.5" />
                          </a>
                          <button
                            onClick={() => openDonationModal(`Event Sponsorship: ${evt.title}`)}
                            className="p-2 rounded-lg border border-stone-200 text-[#ef5a20] hover:bg-stone-50 transition-colors text-[11px] font-bold"
                            title="Sponsor this event"
                          >
                            Sponsor
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </section>

      {/* 5. Host an Outreach / Ministry Partner Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="reveal-up bg-gradient-to-r from-[#000a37] via-[#091b5c] to-[#000a37] text-white p-8 sm:p-12 rounded-3xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden border border-white/10">
          <div className="space-y-3 max-w-xl relative z-10">
            <span className="text-xs font-bold uppercase tracking-widest text-[#ef5a20]">
              Collaborate With Us
            </span>
            <h2 className="font-['Playfair_Display'] font-extrabold text-2xl sm:text-3xl text-white">
              Host a Mercy Link Outreach in Your District
            </h2>
            <p className="text-xs sm:text-sm text-stone-300 leading-relaxed font-['Plus_Jakarta_Sans']">
              Are you a local pastor, district council leader, or school head wishing to conduct a Church Planters seminar, a Community Bible Club launch, or positive parenting workshop?
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 relative z-10 shrink-0">
            <button
              onClick={() => navigateTo('contact')}
              className="px-6 py-3 bg-[#ef5a20] hover:bg-[#d94a14] text-white text-xs font-bold uppercase tracking-wider rounded-full transition-all shadow-md cursor-pointer"
            >
              Contact Ministry Desk
            </button>
            <button
              onClick={() => openDonationModal('Event & Outreach Fund')}
              className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white text-xs font-bold uppercase tracking-wider rounded-full transition-all border border-white/20 cursor-pointer"
            >
              Support Outreaches
            </button>
          </div>
        </div>
      </section>

      {/* RSVP Modal */}
      {selectedEventForModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl border border-stone-200 max-w-lg w-full p-6 sm:p-8 space-y-5 relative">
            <button
              onClick={() => setSelectedEventForModal(null)}
              className="absolute top-5 right-5 p-2 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#ef5a20]">
                Event Registration &amp; RSVP
              </span>
              <h3 className="font-['Playfair_Display'] font-bold text-xl text-[#000a37]">
                {selectedEventForModal.title}
              </h3>
              <p className="text-xs text-stone-500">
                {selectedEventForModal.dateLabel || selectedEventForModal.date} · {selectedEventForModal.location}
              </p>
            </div>

            {rsvpSubmitted ? (
              <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h4 className="font-bold text-emerald-900 text-sm">Registration Received!</h4>
                <p className="text-xs text-emerald-700">
                  Thank you for registering. Our team will contact you with attendee verification and seminar materials.
                </p>
              </div>
            ) : (
              <form onSubmit={handleRsvpSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={rsvpName}
                    onChange={(e) => setRsvpName(e.target.value)}
                    placeholder="e.g. Pastor James Ouma"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs focus:outline-none focus:border-[#ef5a20]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={rsvpEmail}
                      onChange={(e) => setRsvpEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs focus:outline-none focus:border-[#ef5a20]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">Phone / WhatsApp</label>
                    <input
                      type="tel"
                      value={rsvpPhone}
                      onChange={(e) => setRsvpPhone(e.target.value)}
                      placeholder="+256..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs focus:outline-none focus:border-[#ef5a20]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Special Inquiries or Transportation Notes
                  </label>
                  <textarea
                    rows={2}
                    value={rsvpNotes}
                    onChange={(e) => setRsvpNotes(e.target.value)}
                    placeholder="Tell us if you represent a church delegation, require lodging guidance, etc."
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-xs focus:outline-none focus:border-[#ef5a20]"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedEventForModal(null)}
                    className="px-4 py-2 text-xs font-bold text-stone-600 hover:text-stone-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={rsvpSubmitting}
                    className="px-6 py-2.5 rounded-full bg-[#ef5a20] hover:bg-[#d94a14] text-white text-xs font-bold transition-all shadow-md disabled:opacity-50"
                  >
                    {rsvpSubmitting ? 'Registering...' : 'Confirm Registration'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
