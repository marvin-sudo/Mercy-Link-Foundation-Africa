import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { EventItem } from '../types';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Filter,
  Search,
  ExternalLink,
  ChevronRight,
  Send,
  Download,
  Share2,
  X,
  Compass
} from 'lucide-react';

export const EventsPage: React.FC = () => {
  const { events, navigateTo, openDonationModal, addEnquiry } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedEventForModal, setSelectedEventForModal] = useState<EventItem | null>(null);

  // Quick RSVP / Enquiry Form inside modal
  const [rsvpName, setRsvpName] = useState('');
  const [rsvpEmail, setRsvpEmail] = useState('');
  const [rsvpPhone, setRsvpPhone] = useState('');
  const [rsvpNotes, setRsvpNotes] = useState('');
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);

  // Filter categories
  const categories = [
    { id: 'all', label: 'All Events' },
    { id: 'upcoming', label: 'Upcoming Only' },
    { id: 'leadership', label: 'Leadership & Pastors' },
    { id: 'children', label: "Children's Ministry" },
    { id: 'disability', label: 'Disability & Community' },
    { id: 'family', label: 'Family Foundations' }
  ];

  const filteredEvents = events.filter((evt) => {
    // Search filter
    const matchesSearch =
      evt.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      evt.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      evt.description.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (selectedCategory === 'all') return true;
    if (selectedCategory === 'upcoming') return evt.status === 'upcoming';
    if (selectedCategory === 'leadership')
      return evt.category.toLowerCase().includes('leadership') || evt.category.toLowerCase().includes('church');
    if (selectedCategory === 'children')
      return evt.category.toLowerCase().includes('child') || evt.category.toLowerCase().includes('youth');
    if (selectedCategory === 'disability')
      return evt.category.toLowerCase().includes('disability') || evt.category.toLowerCase().includes('community');
    if (selectedCategory === 'family')
      return evt.category.toLowerCase().includes('family') || evt.category.toLowerCase().includes('parent');

    return true;
  });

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
        message: `RSVP for ${selectedEventForModal.title} on ${selectedEventForModal.date} at ${selectedEventForModal.location}. Notes: ${rsvpNotes}`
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
    const details = encodeURIComponent(`${evt.description}\n\nContact: ${evt.contactPerson || 'mercylinkadm@gmail.com'}`);
    const location = encodeURIComponent(evt.location);
    const dateFormatted = evt.date.replace(/-/g, '');
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&location=${location}&dates=${dateFormatted}/${dateFormatted}`;
  };

  return (
    <div className="space-y-12 sm:space-y-16 pb-20">
      {/* 1. Hero Section - Full Width with Background Image & 50% Transparent Navy Blue Overlay */}
      <section className="reveal-up w-full relative overflow-hidden bg-[#000a37] text-white min-h-[260px] sm:min-h-[320px] lg:min-h-[360px] flex items-end py-12 sm:py-16 lg:py-20 px-4 sm:px-8 lg:px-12 xl:px-16 shadow-md border-b border-white/10">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1920&q=80"
            alt="Mercy Link Foundation Africa Gatherings and Conferences"
            className="reveal-image absolute inset-0 w-full h-full object-cover object-center scale-105"
            referrerPolicy="no-referrer"
          />
          {/* 50% Opacity Transparent Navy Blue Overlay (#000a37) */}
          <div className="absolute inset-0 bg-[#000a37]/50" />
        </div>

        <div className="relative z-10 w-full max-w-7xl mx-auto drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#ef5a20]">
            <Calendar className="w-4 h-4 text-[#ef5a20]" />
            <span>Ministry Calendar & Gatherings</span>
            <span aria-hidden="true">·</span>
            <span>Uganda & East Africa</span>
          </div>

          <h1 className="font-['Playfair_Display'] font-extrabold text-2xl sm:text-4xl lg:text-5xl text-white tracking-tight leading-tight">
            Events & Fellowship Calendar
          </h1>

          <p className="text-xs sm:text-sm text-stone-200 max-w-2xl leading-relaxed font-['Plus_Jakarta_Sans']">
            Join Mercy Link Foundation Africa for upcoming pastoral conferences, community Bible clinics, disability family outreaches, and youth leadership training summits across Uganda.
          </p>
        </div>
      </section>

      {/* 2. Search & Filter Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="reveal-up bg-white p-4 sm:p-5 rounded-3xl border border-stone-200/90 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search events by title, district, or topic..."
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

      {/* 3. Event Cards Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {filteredEvents.length === 0 ? (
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 stagger-group">
            {filteredEvents.map((evt) => {
              const eventDate = new Date(evt.date);
              const month = eventDate.toLocaleString('en-US', { month: 'short' }).toUpperCase();
              const day = eventDate.getDate();
              const year = eventDate.getFullYear();

              return (
                <div
                  key={evt.id}
                  className="reveal-up interactive-card bg-white charity-image-shape border border-stone-200/90 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
                >
                  <div className="p-6 space-y-4">
                    {/* Date Badge & Category Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {/* Calendar Icon Badge with Signature Curved Notch */}
                        <div className="w-14 h-16 rounded-2xl bg-[#FAF9F6] border-2 border-[#ef5a20]/30 shadow-2xs flex flex-col items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                          <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#ef5a20] leading-none">
                            {month}
                          </span>
                          <span className="font-['Playfair_Display'] font-black text-2xl text-[#000a37] leading-tight">
                            {day}
                          </span>
                          <span className="text-[9px] font-semibold text-stone-400 leading-none">
                            {year}
                          </span>
                        </div>

                        <div>
                          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#ef5a20] block">
                            {evt.category}
                          </span>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span
                              className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                                evt.status === 'upcoming'
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                  : 'bg-stone-100 text-stone-600'
                              }`}
                            >
                              {evt.status === 'upcoming' ? '• Upcoming' : 'Completed'}
                            </span>
                            {evt.isVirtual && (
                              <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                                Virtual / Online
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Title */}
                    <h3 className="font-['Manrope'] font-bold text-lg text-[#000a37] group-hover:text-[#ef5a20] transition-colors leading-snug">
                      {evt.title}
                    </h3>

                    {/* Metadata: Time & Venue */}
                    <div className="space-y-1.5 text-xs text-stone-600 pt-1">
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-[#ef5a20] shrink-0" />
                        <span>{evt.time}</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <MapPin className="w-3.5 h-3.5 text-[#000a37] shrink-0 mt-0.5" />
                        <span className="line-clamp-2">{evt.location}</span>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-xs text-stone-600 line-clamp-3 leading-relaxed pt-1">
                      {evt.description}
                    </p>

                    {evt.contactPerson && (
                      <p className="text-[11px] text-stone-500 font-medium">
                        <strong className="text-stone-700">Contact:</strong> {evt.contactPerson}
                      </p>
                    )}
                  </div>

                  {/* Action Strip */}
                  <div className="p-6 pt-0 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2">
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
        )}
      </section>

      {/* 4. Host an Outreach / Ministry Partner Banner */}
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
                Event Registration & RSVP
              </span>
              <h3 className="font-['Playfair_Display'] font-bold text-xl text-[#000a37]">
                {selectedEventForModal.title}
              </h3>
              <p className="text-xs text-stone-500">
                {selectedEventForModal.date} · {selectedEventForModal.location}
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
