import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, ExternalLink, Play, Heart, Link as LinkIcon, Check, RefreshCw } from 'lucide-react';

export const VideoModal: React.FC = () => {
  const {
    isVideoModalOpen,
    closeVideoModal,
    navigateTo,
    openDonationModal,
    videoUrl,
    videoTitle,
    setVideoUrl
  } = useApp();

  const [isEditing, setIsEditing] = useState(false);
  const [inputUrl, setInputUrl] = useState(videoUrl);
  const [saveSuccess, setSaveSuccess] = useState(false);

  if (!isVideoModalOpen) return null;

  // Helper to parse any YouTube/Vimeo/MP4 link into direct embed or native video
  const parseVideoSource = (url: string): { type: 'youtube' | 'vimeo' | 'direct' | 'iframe'; src: string; rawUrl: string } => {
    const trimmed = (url || '').trim();

    if (!trimmed) {
      return {
        type: 'youtube',
        src: 'https://www.youtube-nocookie.com/embed/CfuhJXufOsk?autoplay=1&rel=0',
        rawUrl: 'https://www.youtube.com/watch?v=CfuhJXufOsk'
      };
    }

    // Direct MP4 / WebM / OGG video file
    if (trimmed.match(/\.(mp4|webm|ogg|mov)(\?.*)?$/i)) {
      return { type: 'direct', src: trimmed, rawUrl: trimmed };
    }

    // YouTube URLs (standard, share, shorts, embed)
    const ytMatch = trimmed.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/))([\w-]{11})/i);
    if (ytMatch && ytMatch[1]) {
      return {
        type: 'youtube',
        src: `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?autoplay=1&rel=0`,
        rawUrl: `https://www.youtube.com/watch?v=${ytMatch[1]}`
      };
    }

    // Vimeo URLs
    const vimeoMatch = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
    if (vimeoMatch && vimeoMatch[1]) {
      return {
        type: 'vimeo',
        src: `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`,
        rawUrl: trimmed
      };
    }

    // If already an iframe embed
    if (trimmed.includes('youtube.com/embed') || trimmed.includes('player.vimeo.com')) {
      return { type: 'iframe', src: trimmed, rawUrl: trimmed };
    }

    // Fallback to official Mercy Link Foundation Africa documentary video
    return {
      type: 'youtube',
      src: 'https://www.youtube-nocookie.com/embed/CfuhJXufOsk?autoplay=1&rel=0',
      rawUrl: trimmed
    };
  };

  const videoSource = parseVideoSource(videoUrl);

  const handleSaveUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputUrl.trim()) {
      setVideoUrl(inputUrl.trim());
      setSaveSuccess(true);
      setTimeout(() => {
        setSaveSuccess(false);
        setIsEditing(false);
      }, 900);
    }
  };

  const handleResetToDefault = () => {
    const defaultUrl = 'https://www.youtube.com/watch?v=CfuhJXufOsk';
    setInputUrl(defaultUrl);
    setVideoUrl(defaultUrl, 'Mercy Link Foundation Africa Documentary');
    setIsEditing(false);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-stone-200 overflow-hidden my-2 sm:my-8 max-h-[94vh] flex flex-col animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-[#000a37] text-white p-4 sm:p-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#ef5a20] text-white flex items-center justify-center shrink-0 shadow-xs">
              <Play className="w-4 h-4 fill-white" />
            </div>
            <div>
              <h3 className="font-['Manrope'] font-bold text-base sm:text-lg text-white leading-tight">
                {videoTitle || 'Mercy Link Foundation Africa Documentary'}
              </h3>
              <p className="text-[11px] text-white/70">
                Official Ministry Video · Direct In-App Playback
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setInputUrl(videoUrl);
                setIsEditing(!isEditing);
              }}
              className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                isEditing
                  ? 'bg-[#ef5a20] text-white'
                  : 'text-white/80 hover:text-white hover:bg-white/10'
              }`}
              title="Change Video URL"
            >
              <LinkIcon className="w-4 h-4" />
              <span className="hidden sm:inline">{isEditing ? 'Close' : 'Change Link'}</span>
            </button>

            <button
              onClick={closeVideoModal}
              className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
              title="Close Player"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Change Video Link Expandable Bar */}
        {isEditing && (
          <div className="bg-[#FAF9F6] border-b border-stone-200 p-3 sm:p-4 animate-in slide-in-from-top-2 duration-150">
            <form onSubmit={handleSaveUrl} className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#000a37] flex items-center gap-1.5">
                  <LinkIcon className="w-3.5 h-3.5 text-[#ef5a20]" />
                  <span>Paste any YouTube, Vimeo, or MP4 link:</span>
                </label>
                <button
                  type="button"
                  onClick={handleResetToDefault}
                  className="text-[11px] text-stone-500 hover:text-[#ef5a20] flex items-center gap-1 font-semibold"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Restore Official Video</span>
                </button>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={inputUrl}
                  onChange={(e) => setInputUrl(e.target.value)}
                  placeholder="e.g. https://www.youtube.com/watch?v=... or https://youtu.be/..."
                  className="flex-1 bg-white border border-stone-300 rounded-lg px-3 py-2 text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#ef5a20]"
                  autoFocus
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#ef5a20] hover:bg-[#d94a14] text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 shrink-0"
                >
                  {saveSuccess ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Loaded!</span>
                    </>
                  ) : (
                    <span>Play Now</span>
                  )}
                </button>
              </div>
              <p className="text-[11px] text-stone-500">
                Supports YouTube watch links, short URLs (youtu.be), YouTube Shorts, Vimeo, or direct MP4 links. Plays directly inside this window.
              </p>
            </form>
          </div>
        )}

        {/* Video Player Container */}
        <div className="relative aspect-video bg-black flex items-center justify-center shrink-0">
          {videoSource.type === 'direct' ? (
            <video
              controls
              autoPlay
              playsInline
              className="w-full h-full object-contain"
              src={videoSource.src}
            >
              Your browser does not support HTML5 video streaming.
            </video>
          ) : (
            <iframe
              className="w-full h-full"
              src={videoSource.src}
              title={videoTitle || 'Mercy Link Foundation Africa'}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          )}
        </div>

        {/* Video Details & Context */}
        <div className="p-4 sm:p-6 space-y-4 overflow-y-auto flex-1">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-200">
            <div className="flex items-center gap-2 text-xs text-stone-500">
              <span className="font-semibold text-[#000a37]">Mercy Link Foundation Africa</span>
              <span aria-hidden="true">·</span>
              <span>Filmed on Location in Uganda</span>
              <span aria-hidden="true">·</span>
              <span>Faith & Compassion in Action</span>
            </div>

            <a
              href={videoSource.rawUrl || 'https://www.youtube.com/@MercyLinkFoundationAfrica'}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-[#000a37] hover:text-[#ef5a20] hover:underline flex items-center gap-1"
            >
              <span>Watch on YouTube</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <p className="text-xs text-stone-600 leading-relaxed">
            Witness the transformative work of Mercy Link Foundation Africa in empowering local churches, caring for vulnerable children, developing servant leaders, and restoring hope across Uganda.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={() => {
                closeVideoModal();
                navigateTo('programs');
              }}
              className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-lg text-xs font-semibold transition-colors"
            >
              Explore All 7 Ministries →
            </button>

            <button
              onClick={() => {
                closeVideoModal();
                openDonationModal('General Ministry Fund');
              }}
              className="px-4 py-2 bg-[#ef5a20] hover:bg-[#d94a14] text-white rounded-lg text-xs font-bold transition-all shadow-sm flex items-center gap-1.5"
            >
              <Heart className="w-3.5 h-3.5 fill-white" />
              <span>Partner or Donate Today</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
