import React, { useState, useMemo } from 'react';
import {
  X,
  Radio,
  MessageCircle,
  Send,
  Clock,
  ExternalLink,
  ArrowRight
} from 'lucide-react';
import { Article, LiveUpdate } from '../types/news';
import { getSafeArticleImage, handleImageError } from '../utils/imageFallback';

interface LiveBroadcastModalProps {
  articles: Article[];
  liveUpdates: LiveUpdate[];
  onOpenArticle: (article: Article) => void;
  onClose: () => void;
}

export const LiveBroadcastModal: React.FC<LiveBroadcastModalProps> = ({
  articles,
  liveUpdates,
  onOpenArticle,
  onClose,
}) => {
  const desks = [
    'All Desks',
    'National',
    'World',
    'Air & Aerospace',
    'Defense & Security',
    'Economy',
  ];

  const [activeDesk, setActiveDesk] = useState('All Desks');
  const [selectedWireId, setSelectedWireId] = useState<string | null>(null);
  const [notes, setNotes] = useState<{ user: string; text: string; time: string }[]>([]);
  const [newNoteText, setNewNoteText] = useState('');

  const deskArticles = useMemo(() => {
    if (activeDesk === 'All Desks') return articles;
    const filtered = articles.filter((a) => a.category.toLowerCase() === activeDesk.toLowerCase());
    return filtered.length > 0 ? filtered : articles;
  }, [articles, activeDesk]);

  const featuredArticle = deskArticles[0] || articles[0];

  const deskUpdates = useMemo(() => {
    if (activeDesk === 'All Desks') return liveUpdates;
    const filtered = liveUpdates.filter((u) => u.category.toLowerCase() === activeDesk.toLowerCase());
    return filtered.length > 0 ? filtered : liveUpdates;
  }, [liveUpdates, activeDesk]);

  const activeTicker = deskUpdates.find((u) => u.id === selectedWireId) || deskUpdates[0];

  const handleSendNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim()) return;
    setNotes((prev) => [
      ...prev,
      { user: 'Reader Note', text: newNoteText.trim(), time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
    ]);
    setNewNoteText('');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/90 backdrop-blur-md flex justify-center items-center p-2 sm:p-4 md:p-6 animate-fadeIn">
      <div className="bg-neutral-950 w-full max-w-6xl rounded-sm overflow-hidden shadow-2xl border border-neutral-800 flex flex-col h-[90vh]">

        {/* Modal Header */}
        <div className="bg-neutral-900 px-5 py-3 border-b border-neutral-800 flex items-center justify-between text-white">
          <div className="flex items-center space-x-3">
            <span className="flex items-center space-x-1.5 bg-red-600 text-white text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-sm tracking-wider">
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
              <span>LIVE WIRE DESK</span>
            </span>
            <span className="font-extrabold text-sm sm:text-base text-gray-100 hidden sm:inline">
              Air Real News Global Broadcast Briefing
            </span>
          </div>

          <div className="flex items-center space-x-3">
            <div className="hidden md:flex items-center space-x-1 bg-neutral-800 p-1 rounded-sm text-xs">
              {desks.map((d) => (
                <button
                  key={d}
                  onClick={() => setActiveDesk(d)}
                  className={`px-2.5 py-1 rounded-sm text-[11px] font-bold transition-colors ${
                    activeDesk === d ? 'bg-wapo-blue text-white' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-sm bg-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Studio Body */}
        <div className="grid grid-cols-1 lg:grid-cols-12 flex-1 overflow-hidden">

          {/* Main Broadcast Screen */}
          <div className="lg:col-span-8 bg-black flex flex-col justify-between relative overflow-hidden">
            {featuredArticle ? (
              <div className="relative w-full h-full flex items-end bg-black overflow-hidden">
                <img
                  src={getSafeArticleImage(featuredArticle.imageUrl, featuredArticle.category)}
                  alt={featuredArticle.title}
                  onError={handleImageError(featuredArticle.category)}
                  className="absolute inset-0 w-full h-full object-cover opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-black/20" />

                <div className="absolute top-4 left-4 bg-neutral-900/85 backdrop-blur-sm border border-neutral-700 px-3 py-1.5 rounded-sm text-xs text-white flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  <span className="font-mono text-white font-bold">{activeDesk}</span>
                  <span className="text-neutral-400">| {featuredArticle.sourceName || 'ARN Desk'}</span>
                </div>

                <div className="relative z-10 p-6 sm:p-8 max-w-3xl space-y-3">
                  <span className="inline-block bg-wapo-blue text-white text-[10px] font-bold uppercase px-2 py-0.5 tracking-wider">
                    {featuredArticle.category}
                  </span>
                  <h2 className="font-headline text-2xl sm:text-3xl font-bold text-white leading-tight">
                    {featuredArticle.title}
                  </h2>
                  {featuredArticle.subtitle && (
                    <p className="text-xs sm:text-sm text-neutral-200 leading-relaxed line-clamp-3">
                      {featuredArticle.subtitle}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <button
                      onClick={() => {
                        onClose();
                        onOpenArticle(featuredArticle);
                      }}
                      className="bg-wapo-blue hover:bg-wapo-blueDark text-white px-4 py-2 rounded-sm text-xs font-bold flex items-center space-x-1.5 transition-colors"
                    >
                      <span>Open Full Dispatch</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    {featuredArticle.sourceUrl && (
                      <a
                        href={featuredArticle.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-bold text-neutral-200 hover:text-white flex items-center space-x-1 underline"
                      >
                        <span>Original Wire</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center text-neutral-400 text-sm">
                Waiting for live dispatches...
              </div>
            )}

            {/* Lower third banner */}
            {activeTicker && (
              <div className="bg-neutral-900 border-t border-neutral-800 p-3 text-white flex items-center justify-between text-xs">
                <div className="flex items-center space-x-3 overflow-hidden">
                  <span className="bg-wapo-blue text-white font-bold px-2 py-0.5 rounded-sm text-[10px] tracking-wider uppercase shrink-0">
                    {activeTicker.sourceName || activeTicker.category}
                  </span>
                  <span className="font-bold truncate text-gray-200">
                    {activeTicker.title}
                  </span>
                </div>
                <div className="flex items-center space-x-1.5 text-neutral-400 shrink-0 ml-3 font-mono text-[11px]">
                  <Clock className="w-3.5 h-3.5 text-wapo-blueLight" />
                  <span>{activeTicker.timeAgo}</span>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Real Live Wire Feed & Reader Notes */}
          <div className="lg:col-span-4 bg-neutral-900 border-l border-neutral-800 flex flex-col justify-between h-full overflow-hidden">

            <div className="p-3 border-b border-neutral-800 flex items-center justify-between text-xs text-white">
              <div className="flex items-center space-x-2 font-bold">
                <Radio className="w-4 h-4 text-wapo-blueLight" />
                <span>Incoming Wire Stream</span>
              </div>
              <span className="text-[10px] text-emerald-400 font-mono">
                {deskUpdates.length} DISPATCHES
              </span>
            </div>

            <div className="p-4 flex-1 overflow-y-auto space-y-3">
              {deskUpdates.slice(0, 12).map((item) => (
                <div
                  key={item.id}
                  onClick={() => setSelectedWireId(item.id)}
                  className={`p-2.5 rounded-sm border text-xs cursor-pointer transition-colors ${
                    activeTicker?.id === item.id
                      ? 'bg-neutral-800 border-wapo-blue'
                      : 'bg-neutral-950/70 border-neutral-800 hover:border-neutral-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] text-neutral-400 mb-1 font-mono">
                    <span className="font-bold text-wapo-blueLight">{item.sourceName || item.author}</span>
                    <span>{item.timeAgo}</span>
                  </div>
                  <p className="text-gray-200 font-semibold leading-snug">{item.title}</p>
                </div>
              ))}

              {notes.map((msg, i) => (
                <div key={i} className="bg-neutral-950/70 p-2.5 rounded-sm border border-neutral-700 text-xs">
                  <div className="flex items-center justify-between text-[10px] text-neutral-400 mb-1">
                    <span className="font-bold text-wapo-blueLight flex items-center space-x-1">
                      <MessageCircle className="w-3 h-3" />
                      <span>{msg.user}</span>
                    </span>
                    <span className="font-mono">{msg.time}</span>
                  </div>
                  <p className="text-gray-200 leading-relaxed">{msg.text}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleSendNote} className="p-3 border-t border-neutral-800 bg-neutral-950 flex items-center space-x-2">
              <input
                type="text"
                placeholder="Add session briefing note..."
                value={newNoteText}
                onChange={(e) => setNewNoteText(e.target.value)}
                className="flex-1 bg-neutral-900 border border-neutral-700 rounded-sm px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-wapo-blue"
              />
              <button
                type="submit"
                className="bg-wapo-blue text-white p-2 rounded-sm hover:bg-wapo-blueDark transition-colors font-bold"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>

          </div>

        </div>

      </div>
    </div>
  );
};
