import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Mail,
  Phone,
  MapPin,
  Send,
  CheckCircle2,
  Clock,
  Building2,
  ShieldCheck,
  ExternalLink
} from 'lucide-react';

export const ContactPage: React.FC = () => {
  const { contactInfo, addEnquiry } = useApp();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [enquiryType, setEnquiryType] = useState<'general' | 'partnership' | 'volunteer' | 'prayer'>('general');
  const [programInterest, setProgramInterest] = useState('General Mission');
  const [message, setMessage] = useState('');
  const [securityCheck, setSecurityCheck] = useState('');
  const [honeypot, setHoneypot] = useState(''); // Anti-spam honeypot
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot) return; // Silent spam rejection

    // Simple anti-spam validation
    if (securityCheck.trim() !== '7') {
      setErrorMsg('Please answer the simple security question correctly (3 + 4 = 7).');
      return;
    }
    setErrorMsg('');

    setIsSubmitting(true);
    try {
      const id = await addEnquiry({
        type: enquiryType,
        fullName,
        email,
        phone,
        programInterest,
        message
      });
      setSubmittedId(id);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-10 sm:space-y-14 pb-16">
      {/* Header - Full Width with Background Image & Transparent Navy Blue Overlay */}
      <section className="reveal-up w-full relative overflow-hidden bg-[#000a37] text-white py-12 sm:py-16 lg:py-20 px-4 sm:px-8 lg:px-12 xl:px-16 shadow-md border-b border-white/10">
        {/* Relevant Background Photography */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=1920&q=80"
            alt="Kampala and East Africa landscape"
            className="reveal-image absolute inset-0 w-full h-full object-cover object-center scale-105"
            referrerPolicy="no-referrer"
          />
          {/* 50% Opacity Transparent Navy Blue Overlay (#000a37) */}
          <div className="absolute inset-0 bg-[#000a37]/50" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#ef5a20]">
            <span>Get in Touch</span>
            <span aria-hidden="true">·</span>
            <span>Kampala, Uganda</span>
            <span aria-hidden="true">·</span>
            <span>East Africa</span>
          </div>
          <h1 className="font-['Manrope'] font-extrabold text-2xl sm:text-4xl lg:text-5xl text-white tracking-tight leading-tight">
            Connect With Mercy Link
          </h1>
          <p className="text-xs sm:text-sm text-stone-200 max-w-3xl leading-relaxed">
            We welcome inquiries from local churches, development partners, volunteers, and donors. Reach our administrative office in Kampala or submit an online inquiry below.
          </p>
        </div>
      </section>

      {/* Contact Cards Grid & Map Overview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 stagger-group">
          {/* Postal & Physical */}
          <div className="reveal-up interactive-card bg-white p-5 sm:p-6 rounded-2xl border border-stone-200 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#FAF9F6] border border-[#000a37]/20 flex items-center justify-center text-[#000a37]">
              <MapPin className="w-5 h-5" />
            </div>
            <h3 className="font-['Manrope'] font-bold text-base sm:text-lg text-[#000a37]">
              Physical & Postal Address
            </h3>
            <div className="text-xs text-stone-600 space-y-1 leading-relaxed">
              <p className="font-semibold text-stone-900">{contactInfo.postalAddress}</p>
              <p>{contactInfo.physicalLocation}</p>
              <p>{contactInfo.country} (East Africa)</p>
              <p className="text-[11px] text-stone-400 pt-1">Operations across {contactInfo.regions}</p>
            </div>
          </div>

          {/* Electronic Mail */}
          <div className="reveal-up interactive-card bg-white p-5 sm:p-6 rounded-2xl border border-stone-200 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#FAF9F6] border border-[#000a37]/20 flex items-center justify-center text-[#000a37]">
              <Mail className="w-5 h-5" />
            </div>
            <h3 className="font-['Manrope'] font-bold text-base sm:text-lg text-[#000a37]">
              Official Email Inboxes
            </h3>
            <div className="text-xs text-stone-600 space-y-2">
              <div>
                <p className="text-[11px] text-stone-400 uppercase font-semibold">General Ministry Desk</p>
                <a
                  href={`mailto:${contactInfo.emails[0]}`}
                  className="font-bold text-[#000a37] hover:text-[#ef5a20] transition-colors"
                >
                  {contactInfo.emails[0]}
                </a>
              </div>
              <div>
                <p className="text-[11px] text-stone-400 uppercase font-semibold">Administration & Accounts</p>
                <a
                  href={`mailto:${contactInfo.emails[1]}`}
                  className="font-bold text-[#000a37] hover:text-[#ef5a20] transition-colors"
                >
                  {contactInfo.emails[1]}
                </a>
              </div>
            </div>
          </div>

          {/* Telephone Lines */}
          <div className="reveal-up interactive-card bg-white p-5 sm:p-6 rounded-2xl border border-stone-200 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#FAF9F6] border border-[#ef5a20]/20 flex items-center justify-center text-[#ef5a20]">
              <Phone className="w-5 h-5" />
            </div>
            <h3 className="font-['Manrope'] font-bold text-base sm:text-lg text-[#000a37]">
              Direct Telephone & WhatsApp
            </h3>
            <div className="text-xs text-stone-600 space-y-1.5">
              {contactInfo.phones.map((phone, idx) => (
                <div key={phone} className="flex items-center justify-between">
                  <span className="text-[11px] text-stone-400">
                    {idx === 0 ? 'Main Office' : idx === 1 ? 'Admin Line' : 'Field Desk'}:
                  </span>
                  <a
                    href={`tel:${phone.replace(/\s+/g, '')}`}
                    className="font-mono font-bold text-stone-800 hover:text-[#ef5a20]"
                  >
                    {phone}
                  </a>
                </div>
              ))}
              <p className="text-[11px] text-stone-400 pt-1">Operating Hours: Mon - Fri, 8:30 AM - 5:00 PM EAT</p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Interactive Contact Form & Location Visual */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Left: Contact Form */}
          <div className="reveal-left lg:col-span-7 bg-white p-5 sm:p-8 lg:p-10 rounded-2xl sm:rounded-3xl border border-stone-200 shadow-sm space-y-6">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#ef5a20]">
                Send a Secure Message
              </span>
              <h2 className="font-['Manrope'] font-bold text-xl sm:text-2xl text-[#000a37]">
                How Can We Serve You?
              </h2>
              <p className="text-xs text-stone-500">
                Messages are routed to the relevant coordinator in Kampala. You will receive an acknowledgment email.
              </p>
            </div>

            {submittedId ? (
              <div className="p-6 sm:p-8 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h3 className="font-['Manrope'] font-bold text-lg sm:text-xl text-emerald-900">
                  Message Successfully Sent!
                </h3>
                <p className="text-xs text-emerald-800">
                  Reference Tracking Code: <strong>{submittedId}</strong>.
                  Our administrative secretariat will review and reply within 24 to 48 business hours.
                </p>
                <button
                  onClick={() => setSubmittedId(null)}
                  className="text-xs text-[#000a37] hover:text-[#ef5a20] underline font-bold"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Honeypot field (hidden from legitimate users) */}
                <input
                  type="text"
                  name="website_url"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  className="hidden"
                  tabIndex={-1}
                  autoComplete="off"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Your Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. John Okello"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3.5 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ef5a20]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="name@domain.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ef5a20]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Phone Number / WhatsApp
                    </label>
                    <input
                      type="tel"
                      placeholder="+256 7..."
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3.5 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ef5a20]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Enquiry Category
                    </label>
                    <select
                      value={enquiryType}
                      onChange={(e) => setEnquiryType(e.target.value as any)}
                      className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#ef5a20]"
                    >
                      <option value="general">General Inquiry</option>
                      <option value="partnership">Church / NGO Partnership</option>
                      <option value="volunteer">Volunteering & Mission Service</option>
                      <option value="prayer">Prayer Request</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Related Ministry Program
                  </label>
                  <select
                    value={programInterest}
                    onChange={(e) => setProgramInterest(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#ef5a20]"
                  >
                    <option value="General Mission">General Mission & Inquiries</option>
                    <option value="Disability Ministry">Disability Ministry</option>
                    <option value="Prison Ministry">Prison Ministry</option>
                    <option value="Church Planter Training">Church Planter Training</option>
                    <option value="Family Foundations / Parenting">Family Foundations / Positive Parenting</option>
                    <option value="Children's Ministry">Children's Ministry & Bible Hubs</option>
                    <option value="Education Fund">Mercy Link Education Fund</option>
                    <option value="The Better Life Program">The Better Life Program</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Your Message / Inquiry *
                  </label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Write your message here..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ef5a20]"
                  />
                </div>

                {/* Spam Protection Challenge */}
                <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
                  <label className="block text-[11px] font-bold text-stone-700 mb-1">
                    Spam Verification: What is 3 + 4? *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter answer (e.g. 7)"
                    value={securityCheck}
                    onChange={(e) => setSecurityCheck(e.target.value)}
                    className="w-32 px-3 py-1.5 text-xs border border-stone-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#ef5a20]"
                  />
                  {errorMsg && <p className="text-[11px] text-red-600 mt-1">{errorMsg}</p>}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="interactive-button w-full py-3.5 bg-[#000a37] hover:bg-[#000a37]/90 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-colors text-center"
                >
                  {isSubmitting ? 'Sending Message...' : 'Send Message to Secretariat'}
                </button>
              </form>
            )}
          </div>

          {/* Right: Location Map & Ministry Presence */}
          <div className="reveal-right lg:col-span-5 space-y-6">
            <div className="bg-[#000a37] text-white p-6 sm:p-8 rounded-3xl shadow-sm space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#ef5a20]">
                Regional Headquarters
              </span>
              <h3 className="font-['Manrope'] font-bold text-xl text-white">
                Kampala, Uganda
              </h3>
              <p className="text-xs text-white/80 leading-relaxed">
                Our central secretariat is located in Bulange Mengo, Kampala, serving as the coordination hub for field directors and pastors across Uganda's 70+ reached districts.
              </p>

              <div className="pt-2 border-t border-white/10 space-y-2 text-xs text-white/70">
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-[#ef5a20]" />
                  <span>Bulange Mengo, Kampala, Uganda</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#ef5a20]" />
                  <span>Monday - Friday: 8:30 AM - 5:00 PM (EAT)</span>
                </div>
              </div>

              {/* Official Social Media Channels */}
              <div className="pt-3 border-t border-white/10 space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#ef5a20] block">
                  Official Social Channels
                </span>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <a
                    href="https://www.facebook.com/pages/Mercy-Link-FoundationAfrica/212454875452484"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-[#1877F2] text-white text-xs font-medium transition-all"
                    title="Facebook: Mercy Link Foundation Africa"
                  >
                    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                    </svg>
                    <span>Facebook</span>
                  </a>

                  <a
                    href="https://twitter.com/mercylinkafrica"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-black text-white text-xs font-medium transition-all"
                    title="X (Twitter): @mercylinkafrica"
                  >
                    <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                    <span>X (Twitter)</span>
                  </a>

                  <a
                    href="https://www.linkedin.com/in/mercylink-foundation-africa-5b335144a/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-[#0A66C2] text-white text-xs font-medium transition-all"
                    title="LinkedIn: Mercy Link Foundation Africa"
                  >
                    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                      <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                    </svg>
                    <span>LinkedIn</span>
                  </a>

                  <a
                    href="https://www.youtube.com/@MercyLinkFoundationAfrica"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-[#FF0000] text-white text-xs font-medium transition-all"
                    title="YouTube: @MercyLinkFoundationAfrica"
                  >
                    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                    </svg>
                    <span>YouTube</span>
                  </a>

                  <a
                    href="https://www.tiktok.com/@mercylink.foundation"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-black hover:text-[#00f2fe] text-white text-xs font-medium transition-all"
                    title="TikTok: @mercylink.foundation"
                  >
                    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 3 15.69 6.34 6.34 0 0 0 9.35 22a6.33 6.33 0 0 0 6.32-6.31V9.2a8.16 8.16 0 0 0 4.92 1.63V7.38a4.85 4.85 0 0 1-1-.69z" />
                    </svg>
                    <span>TikTok</span>
                  </a>

                  <a
                    href="https://wa.me/256392003454"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-[#25D366] text-white text-xs font-medium transition-all"
                    title="WhatsApp: +(256) 392 003 454"
                  >
                    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                      <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
                    </svg>
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Official Banking Information Card */}
            <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm space-y-3">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#000a37]" />
                <h4 className="font-['Manrope'] font-bold text-sm text-[#000a37]">
                  Official Banking Details
                </h4>
              </div>
              <div className="text-xs text-stone-600 space-y-1.5 font-mono">
                <p className="flex justify-between">
                  <span className="font-sans text-stone-500">Bank:</span>
                  <strong className="text-stone-900">{contactInfo.bankName}</strong>
                </p>
                <p className="flex justify-between">
                  <span className="font-sans text-stone-500">Account Name:</span>
                  <strong className="text-stone-900">{contactInfo.bankAccountTitle}</strong>
                </p>
                <div className="p-2.5 bg-[#FAF9F6] border border-stone-200/80 rounded-xl space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-sans text-stone-500">Dollar Account:</span>
                    <strong className="text-stone-900 text-xs font-bold">{contactInfo.bankAccountNumberUSD || '50244877001'}</strong>
                  </div>
                  <div className="flex items-center justify-between border-t border-stone-200/60 pt-1">
                    <span className="font-sans text-stone-500">Shillings Account:</span>
                    <strong className="text-stone-900 text-xs font-bold">{contactInfo.bankAccountNumberUGX || '50244877002'}</strong>
                  </div>
                </div>
                <p className="flex justify-between">
                  <span className="font-sans text-stone-500">SWIFT Code:</span>
                  <strong className="text-stone-900 font-bold">{contactInfo.bankSwift}</strong>
                </p>
              </div>
            </div>

            {/* Simulated Interactive Map Display */}
            <div className="bg-stone-100 rounded-3xl overflow-hidden border border-stone-200 relative p-6 text-center space-y-3 min-h-[220px] flex flex-col justify-center items-center">
              <MapPin className="w-8 h-8 text-[#ef5a20] mx-auto animate-bounce" />
              <div>
                <h4 className="font-['Manrope'] font-bold text-sm text-[#000a37]">
                  Mengo Bulange Outreach Center
                </h4>
                <p className="text-xs text-stone-500">
                  Kampala District, Uganda (East Africa)
                </p>
              </div>
              <p className="text-[11px] text-stone-400 max-w-xs">
                Coordinates: 0.3136° N, 32.5594° E · Visits by appointment for church delegations & partners.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
