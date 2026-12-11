import React, { useState, useRef } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  Users,
  ChevronRight,
  Clock
} from 'lucide-react';

interface VideoBroadcastHubProps {
  onOpenLiveModal: () => void;
}

interface UpNextItem {
  title: string;
  duration: string;
  thumbnail: string;
}

export const VideoBroadcastHub: React.FC<VideoBroadcastHubProps> = ({
  onOpenLiveModal,
}) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const upNext: UpNextItem[] = [
    {
      title: 'Inside the Geneva Air Protocols: What the New Immunity Clauses Mean',
      duration: '12:40',
      thumbnail: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=400&q=80',
    },
    {
      title: 'ICAO Satellite Radar: A Live Telemetry Walkthrough',
      duration: '08:15',
      thumbnail: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=400&q=80',
    },
    {
      title: 'Brent Crude Slips as Global Transit Anxiety Eases',
      duration: '05:32',
      thumbnail: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=400&q=80',
    },
    {
      title: 'From the London Bureau: 16:00 GMT Briefing Preview',
      duration: '03:58',
      thumbnail: 'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=400&q=80',
    },
  ];

  return (
    <section className="mb-14">
      {/* Section Header */}
      <div className="flex items-end justify-between border-b border-neutral-900 dark:border-neutral-700 pb-2 mb-6">
        <div>
          <span className="wapo-kicker text-[11px]">Video</span>
          <h3 className="font-headline text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-white mt-1">
            Air Real News Live
          </h3>
        </div>
        <button
          onClick={onOpenLiveModal}
          className="text-xs font-bold text-wapo-blue hover:underline flex items-center space-x-1 shrink-0"
        >
          <span>Open Full Studio</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

        {/* Main Video Stream */}
        <div className="lg:col-span-8">
          <div className="relative aspect-video w-full bg-black overflow-hidden group">
            <video
              ref={videoRef}
              src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
              poster="https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=1200&q=80"
              className="w-full h-full object-cover"
              autoPlay
              loop
              muted={isMuted}
              playsInline
            />

            {/* Live tag */}
            <div className="absolute top-0 left-0 bg-red-600 text-white text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 flex items-center space-x-1.5 z-10 font-sans">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              <span>Live</span>
            </div>

            {/* Viewer count */}
            <div className="absolute top-0 right-0 bg-black/70 text-white text-[11px] font-sans px-2.5 py-1 flex items-center space-x-1.5 z-10">
              <Users className="w-3.5 h-3.5" />
              <span>19,420 watching</span>
            </div>

            {/* Controls overlay */}
            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent px-3 py-3 flex items-center justify-between z-10 opacity-95 group-hover:opacity-100 transition-opacity">
              <div className="flex items-center space-x-3">
                <button
                  onClick={togglePlay}
                  className="text-white hover:text-neutral-300 transition-colors"
                  title={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
                </button>
                <button
                  onClick={toggleMute}
                  className="text-white hover:text-neutral-300 transition-colors"
                  title={isMuted ? 'Unmute' : 'Mute'}
                >
                  {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                </button>
                <span className="text-white text-[11px] font-sans tracking-wide hidden sm:inline">
                  ARN London Desk
                </span>
              </div>

              <button
                onClick={onOpenLiveModal}
                className="text-white hover:text-neutral-300 transition-colors"
                title="Theater Mode"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Headline & meta below the player */}
          <div className="pt-4">
            <h4
              onClick={onOpenLiveModal}
              className="font-headline text-xl sm:text-2xl font-bold text-neutral-900 dark:text-white leading-snug cursor-pointer hover:text-wapo-blue transition-colors"
            >
              Geneva Civil Airspace Protocols: Special Broadcast
            </h4>
            <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed mt-2 font-sans">
              Continuous coverage from the ARN global desk as delegations ratify the new civilian airspace immunity framework and verification centers come online.
            </p>
            <div className="flex items-center space-x-2 text-[11px] text-neutral-500 dark:text-neutral-400 mt-3 font-sans uppercase tracking-wide">
              <Clock className="w-3.5 h-3.5" />
              <span>Streaming live from ARN London Bureau</span>
              <span>&bull;</span>
              <span>Updated 2 min ago</span>
            </div>
          </div>
        </div>

        {/* Up Next rail */}
        <div className="lg:col-span-4">
          <h4 className="wapo-kicker text-[11px] border-b border-neutral-200 dark:border-neutral-800 pb-2 mb-4">
            Up Next
          </h4>
          <div className="space-y-4">
            {upNext.map((item, idx) => (
              <div
                key={idx}
                onClick={onOpenLiveModal}
                className="flex items-start space-x-3 cursor-pointer group"
              >
                <div className="relative w-28 sm:w-32 aspect-video shrink-0 overflow-hidden bg-neutral-800">
                  <img
                    src={item.thumbnail}
                    alt={item.title}
                    className="w-full h-full object-cover transform transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                  <span className="absolute bottom-1 right-1 bg-black/80 text-white text-[9px] font-sans px-1 py-0.5">
                    {item.duration}
                  </span>
                </div>
                <h5 className="font-serif text-[13px] leading-snug text-neutral-900 dark:text-neutral-100 group-hover:text-wapo-blue transition-colors line-clamp-3">
                  {item.title}
                </h5>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Wire Ticker */}
      <div className="mt-8 bg-wapo-cream dark:bg-neutral-900 border-t border-b border-neutral-200 dark:border-neutral-800 py-2.5 px-3 flex items-center space-x-3 text-xs">
        <span className="bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-bold px-2 py-0.5 text-[10px] tracking-wider shrink-0 uppercase font-sans">
          Live Wire
        </span>
        <div className="overflow-hidden whitespace-nowrap">
          <p className="text-neutral-700 dark:text-neutral-200 animate-ticker flex space-x-8 font-sans">
            <span>&bull; Ratified Geneva Air Protocols guarantee immediate immunity for commercial passenger airliners</span>
            <span>&bull; ICAO installs real-time satellite radar telemetry in neutral verification centers</span>
            <span>&bull; Brent Crude drops to $76.10 on easing global transit anxieties</span>
            <span>&bull; Next live briefing scheduled for 16:00 GMT from ARN London Bureau</span>
          </p>
        </div>
      </div>
    </section>
  );
};
