import React, { useEffect, useState } from 'react';
import {
  Camera,
  Play,
  Pause,
  X,
  Share2,
  Heart,
  Sparkles,
  Image as ImageIcon,
} from 'lucide-react';
import { MomentItem, Theme } from '../types';

interface MomentsScreenProps {
  theme: Theme;
  moments: MomentItem[];
  onOpenCapture: () => void;
  onShowNotice?: (message: string) => void;
}

export const MomentsScreen: React.FC<MomentsScreenProps> = ({
  theme,
  moments,
  onOpenCapture,
  onShowNotice,
}) => {
  const isDark = theme === 'dark';
  const [activeFilter, setActiveFilter] = useState<'all' | 'photos' | 'videos'>('all');
  const [selectedMoment, setSelectedMoment] = useState<MomentItem | null>(null);
  const [favoriteIds, setFavoriteIds] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(moments.filter((m) => m.isFavorite).map((m) => [m.id, true]))
  );
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);

  useEffect(() => {
    setIsPlayingVideo(false);
    setVideoProgress(0);
  }, [selectedMoment?.id]);

  useEffect(() => {
    if (!isPlayingVideo || !selectedMoment || selectedMoment.type !== 'video') return;
    const id = setInterval(() => {
      setVideoProgress((prev) => {
        if (prev >= 100) {
          setIsPlayingVideo(false);
          return 0;
        }
        return prev + 4;
      });
    }, 180);
    return () => clearInterval(id);
  }, [isPlayingVideo, selectedMoment]);

  const cleanLabel = (text: string) => text.replace(/\s*\(Demo\)\s*/gi, '').trim();

  const filteredMoments = moments.filter((item) => {
    if (activeFilter === 'photos') return item.type === 'photo';
    if (activeFilter === 'videos') return item.type === 'video';
    return true;
  });

  const todayMoments = filteredMoments.filter((m) => m.dateCategory === 'Today');
  const yesterdayMoments = filteredMoments.filter((m) => m.dateCategory === 'Yesterday');
  const earlierMoments = filteredMoments.filter(
    (m) => m.dateCategory !== 'Today' && m.dateCategory !== 'Yesterday'
  );

  const toggleFavorite = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setFavoriteIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderGrid = (items: MomentItem[]) => (
    <div className="grid grid-cols-2 gap-3">
      {items.map((moment) => {
        const isFav = Boolean(favoriteIds[moment.id]);
        return (
          <button
            type="button"
            key={moment.id}
            onClick={() => setSelectedMoment(moment)}
            className={`group relative rounded-[18px] overflow-hidden cursor-pointer border text-left transition-all duration-300 active:scale-[0.98] aspect-[4/5] ${
              isDark
                ? 'border-purple-500/20 bg-[#160e28] shadow-[0_8px_22px_rgba(0,0,0,0.4)]'
                : 'border-white/95 bg-white shadow-[0_8px_22px_rgba(124,58,237,0.1)]'
            }`}
          >
            <img
              src={moment.url}
              alt={moment.title}
              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
            />

            {/* Top & bottom gradient scrims keeping center thumbnail clear */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/82 p-2.5 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-1">
                <span className="px-2 py-0.5 rounded-full bg-black/55 backdrop-blur-md text-[9.5px] text-white/95 font-medium tabular-nums inline-flex items-center space-x-1">
                  <ImageIcon className="w-2.5 h-2.5 text-white/85" />
                  <span>{moment.timestamp}</span>
                </span>

                <div className="flex items-center space-x-1">
                  {moment.type === 'video' && (
                    <span className="flex items-center space-x-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-violet-600 to-purple-600 shadow-xs text-[9.5px] text-white font-semibold tabular-nums">
                      <Play className="w-2.5 h-2.5 fill-white" />
                      <span>{moment.videoDuration || '0:28'}</span>
                    </span>
                  )}
                  {isFav && moment.type !== 'video' && (
                    <span className="w-5 h-5 rounded-full bg-black/45 backdrop-blur-md flex items-center justify-center">
                      <Heart className="w-2.5 h-2.5 text-fuchsia-300 fill-fuchsia-300" />
                    </span>
                  )}
                </div>
              </div>

              <div className="min-w-0">
                <h4 className="text-white text-[12px] font-bold font-['Space_Grotesk'] leading-tight truncate drop-shadow-sm">
                  {moment.title}
                </h4>
                <p className="text-white/82 text-[10px] truncate mt-0.5">
                  {moment.location}
                </p>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );

  const renderSection = (title: string, items: MomentItem[]) => {
    if (items.length === 0) return null;
    return (
      <section className="mb-5">
        <div className="flex items-center justify-between mb-2.5 px-0.5">
          <h3
            className={`text-[11px] font-bold tracking-[0.07em] uppercase ${
              isDark ? 'text-purple-300' : 'text-[#7c3aed]'
            }`}
          >
            {title}
          </h3>
          <span
            className={`text-[11px] font-medium tabular-nums ${
              isDark ? 'text-neutral-400' : 'text-[#6e6585]'
            }`}
          >
            {items.length} {items.length === 1 ? 'item' : 'items'}
          </span>
        </div>
        {renderGrid(items)}
      </section>
    );
  };

  return (
    <div className="flex-1 flex flex-col relative overflow-hidden min-h-0 select-none">
      {/* Scrollable Gallery Area with bottom padding clearing floating Camera button */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-5 pt-1.5 pb-24">
        <p
          className={`text-[13px] leading-[1.35] font-medium mb-3.5 ${
            isDark ? 'text-neutral-300/90' : 'text-[#5b5173]'
          }`}
        >
          Smart Glasses demo archive & session captures
        </p>

        {/* Filter Pills: All, Photos, Videos */}
        <div className="flex items-center space-x-2 mb-5">
          {[
            { id: 'all', label: 'All' },
            { id: 'photos', label: 'Photos' },
            { id: 'videos', label: 'Videos' },
          ].map((tab) => {
            const active = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFilter(tab.id as 'all' | 'photos' | 'videos')}
                className={`min-h-[34px] px-4 py-1.5 rounded-full text-[12px] font-semibold transition-all active:scale-95 inline-flex items-center justify-center ${
                  active
                    ? 'bg-gradient-to-r from-[#7c3aed] to-[#9333ea] text-white shadow-[0_6px_16px_rgba(124,58,237,0.34)]'
                    : isDark
                    ? 'bg-white/6 border border-white/10 text-neutral-300 hover:bg-white/10'
                    : 'bg-white/88 border border-white text-[#2f2744] hover:bg-white shadow-[0_3px_10px_rgba(124,58,237,0.06)]'
                }`}
              >
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {filteredMoments.length === 0 ? (
          <div
            className={`rounded-[22px] border p-8 text-center flex flex-col items-center justify-center ${
              isDark
                ? 'bg-[#150f25]/80 border-purple-500/20 text-neutral-300'
                : 'bg-white/85 border-white/95 text-neutral-700 shadow-xs'
            }`}
          >
            <ImageIcon className="w-8 h-8 text-purple-400 mb-2 opacity-80" />
            <p className="text-sm font-bold font-['Space_Grotesk']">No captures yet</p>
            <p className="text-xs opacity-75 mt-1 mb-4">
              Tap the camera button below to frame a photo or video from your glasses.
            </p>
            <button
              type="button"
              onClick={onOpenCapture}
              className="px-4 py-2 rounded-full bg-purple-600 text-white text-xs font-semibold"
            >
              Open Viewfinder
            </button>
          </div>
        ) : (
          <>
            {renderSection('Today', todayMoments)}
            {renderSection('Yesterday', yesterdayMoments)}
            {renderSection('Earlier', earlierMoments)}
          </>
        )}
      </div>

      {/* Floating Camera Capture Button */}
      <button
        type="button"
        onClick={onOpenCapture}
        className="absolute bottom-3.5 right-4 z-20 w-[50px] h-[50px] rounded-full bg-gradient-to-tr from-[#6d28d9] via-[#7c3aed] to-[#a855f7] text-white shadow-[0_10px_24px_rgba(124,58,237,0.42)] ring-2 ring-white/50 hover:brightness-110 active:scale-95 transition-all flex items-center justify-center"
        title="Capture via Viewfinder"
        aria-label="Capture photo or video"
      >
        <Camera className="w-5 h-5 stroke-[2.1]" />
      </button>

      {/* Full-Screen Media Preview Modal */}
      {selectedMoment && (
        <div className="absolute inset-0 z-50 bg-[#070310]/96 backdrop-blur-2xl flex flex-col justify-between p-5 text-white animate-screen-enter">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setSelectedMoment(null)}
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              aria-label="Close preview"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="text-center px-3 min-w-0">
              <h3 className="text-sm font-bold font-['Space_Grotesk'] truncate">
                {selectedMoment.title}
              </h3>
              <p className="text-[11px] text-neutral-400 truncate">
                {cleanLabel(selectedMoment.location)} • {selectedMoment.timestamp}
              </p>
            </div>
            <div className="flex items-center space-x-1.5">
              <button
                type="button"
                onClick={(e) => toggleFavorite(e, selectedMoment.id)}
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                aria-label="Toggle favorite"
              >
                <Heart
                  className={`w-4 h-4 ${
                    favoriteIds[selectedMoment.id]
                      ? 'text-fuchsia-400 fill-fuchsia-400'
                      : 'text-white'
                  }`}
                />
              </button>
              <button
                type="button"
                onClick={() => {
                  onShowNotice?.('Moment summary copied for sharing.');
                }}
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                aria-label="Share moment"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="my-auto flex flex-col items-center">
            <div className="w-full max-h-[48vh] rounded-[24px] overflow-hidden border border-purple-500/30 relative shadow-2xl bg-black">
              <img
                src={selectedMoment.url}
                alt={selectedMoment.title}
                className="w-full h-full max-h-[48vh] object-contain mx-auto"
              />
              {selectedMoment.type === 'video' && (
                <button
                  type="button"
                  onClick={() => setIsPlayingVideo((prev) => !prev)}
                  className="absolute inset-0 flex items-center justify-center bg-black/25 hover:bg-black/35 transition-colors"
                  aria-label={isPlayingVideo ? 'Pause video preview' : 'Play video preview'}
                >
                  <div className="w-14 h-14 rounded-full bg-purple-600/90 text-white flex items-center justify-center shadow-[0_0_24px_rgba(168,85,247,0.65)] ring-2 ring-white/30">
                    {isPlayingVideo ? (
                      <Pause className="w-6 h-6 fill-white" />
                    ) : (
                      <Play className="w-6 h-6 fill-white ml-0.5" />
                    )}
                  </div>
                </button>
              )}
            </div>

            {selectedMoment.type === 'video' && (
              <div className="w-full mt-3 px-1">
                <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400 mb-1 tabular-nums">
                  <span>{isPlayingVideo ? 'Playing clip' : 'Tap to preview'}</span>
                  <span>{selectedMoment.videoDuration || '0:30'}</span>
                </div>
                <div className="w-full h-1 rounded-full bg-white/15 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-400 transition-all duration-150"
                    style={{ width: `${videoProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {selectedMoment.arTelemetry && (
            <div className="p-3.5 rounded-2xl bg-white/6 border border-purple-500/30 text-xs space-y-1.5">
              <div className="flex items-center justify-between text-purple-300 font-semibold text-[11px]">
                <span className="inline-flex items-center space-x-1">
                  <Sparkles className="w-3 h-3" />
                  <span>Smart Vision Context</span>
                </span>
                <span className="tabular-nums text-neutral-300">
                  {cleanLabel(selectedMoment.arTelemetry.battery)}
                </span>
              </div>
              <p className="text-white font-medium">
                {selectedMoment.arTelemetry.weather}
                {selectedMoment.arTelemetry.compass && ` • ${selectedMoment.arTelemetry.compass}`}
                {selectedMoment.arTelemetry.elevation &&
                  ` • ${selectedMoment.arTelemetry.elevation}`}
              </p>
              {selectedMoment.arTelemetry.aiNotes && (
                <p className="text-neutral-300 text-[11px] leading-snug">
                  {selectedMoment.arTelemetry.aiNotes.replace(/^Demo HUD preview:\s*/i, '')}
                </p>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => setSelectedMoment(null)}
            className="w-full h-11 rounded-2xl bg-gradient-to-r from-violet-600 to-purple-600 hover:brightness-110 text-white font-semibold text-xs transition-all mt-3"
          >
            Close Preview
          </button>
        </div>
      )}
    </div>
  );
};
