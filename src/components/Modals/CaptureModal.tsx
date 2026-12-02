import React, { useState, useEffect } from 'react';
import { X, Camera, Video, Check } from 'lucide-react';
import { MomentItem } from '../../types';

interface CaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPhotoCaptured: (moment: MomentItem) => void;
  isDark: boolean;
  initialMode?: 'photo' | 'video';
}

export const CaptureModal: React.FC<CaptureModalProps> = ({
  isOpen,
  onClose,
  onPhotoCaptured,
  initialMode = 'photo',
}) => {
  const [captureMode, setCaptureMode] = useState<'photo' | 'video'>(initialMode);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [isCapturing, setIsCapturing] = useState(false);
  const [capturedFlash, setCapturedFlash] = useState(false);
  const [flashSuccess, setFlashSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setCaptureMode(initialMode);
    } else {
      setIsRecording(false);
      setRecordingSeconds(0);
      setIsCapturing(false);
      setCapturedFlash(false);
      setFlashSuccess(false);
    }
  }, [isOpen, initialMode]);

  useEffect(() => {
    if (!isRecording) return;
    const interval = setInterval(() => {
      setRecordingSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isRecording]);

  if (!isOpen) return null;

  const formatDuration = (secs: number) => {
    const safeSecs = Math.max(1, secs);
    const mins = Math.floor(safeSecs / 60);
    const rem = safeSecs % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const handleCapture = () => {
    if (captureMode === 'video') {
      if (!isRecording) {
        setRecordingSeconds(0);
        setIsRecording(true);
        return;
      }

      const finalDuration = formatDuration(recordingSeconds);
      setIsRecording(false);
      setIsCapturing(true);
      setFlashSuccess(true);

      const newMoment: MomentItem = {
        id: `moment-${Date.now()}`,
        type: 'video',
        url: '/assets/images/pov_street.jpg',
        title: `Demo Video #${Math.floor(Math.random() * 900 + 100)}`,
        dateCategory: 'Today',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        location: 'Simulated Glasses View (Demo)',
        aspect: 'tall',
        videoDuration: finalDuration,
        arTelemetry: {
          battery: 'Sample 92%',
          weather: 'Demo HUD • Preview Mode',
          compass: `Video Clip • ${finalDuration}`,
          aiNotes: 'Simulated optical video added to session demo archive'
        },
        isFavorite: false
      };

      onPhotoCaptured(newMoment);

      setTimeout(() => {
        setIsCapturing(false);
        setFlashSuccess(false);
        setRecordingSeconds(0);
        onClose();
      }, 700);
      return;
    }

    setIsCapturing(true);
    setCapturedFlash(true);

    setTimeout(() => {
      setCapturedFlash(false);
      setFlashSuccess(true);

      const newMoment: MomentItem = {
        id: `moment-${Date.now()}`,
        type: 'photo',
        url: '/assets/images/pov_street.jpg',
        title: `Demo Capture #${Math.floor(Math.random() * 900 + 100)}`,
        dateCategory: 'Today',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        location: 'Simulated Glasses View (Demo)',
        aspect: 'tall',
        arTelemetry: {
          battery: 'Sample 92%',
          weather: 'Demo HUD • Preview Mode',
          compass: 'Preview Frame • 4K Mock',
          aiNotes: 'Simulated optical capture added to session demo archive'
        },
        isFavorite: false
      };

      onPhotoCaptured(newMoment);

      setTimeout(() => {
        setIsCapturing(false);
        setFlashSuccess(false);
        onClose();
      }, 700);
    }, 250);
  };

  return (
    <div className="absolute inset-0 z-50 bg-black flex flex-col justify-between text-white overflow-hidden animate-fade-in">
      {/* Capture Flash overlay */}
      {capturedFlash && (
        <div className="absolute inset-0 bg-white z-50 pointer-events-none transition-opacity duration-200" />
      )}

      {/* Viewfinder Background (simulated high-tech smart glasses live video feed) */}
      <div className="absolute inset-0 z-0">
        <img
          src="/assets/images/pov_street.jpg"
          alt="Viewfinder feed"
          className="w-full h-full object-cover transition-all duration-300"
        />
        {/* Subtle HUD scanning grid overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-black/30 to-black/80" />
      </div>

      {/* Top HUD Controls */}
      <div className="relative z-10 px-5 pt-4 flex items-center justify-between">
        <button
          onClick={onClose}
          className="p-2 rounded-full bg-black/60 backdrop-blur-md text-white/90 hover:text-white border border-white/20 active:scale-95"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Smart Glasses HUD Status Badge */}
        {isRecording ? (
          <div className="flex items-center space-x-2 px-3 py-1 rounded-full bg-red-950/80 border border-red-500/50 text-[11px] backdrop-blur-md text-red-200">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
            <span className="font-mono tracking-wider">REC {formatDuration(recordingSeconds)}</span>
          </div>
        ) : (
          <div className="flex items-center space-x-2 px-3 py-1 rounded-full bg-purple-950/70 border border-purple-500/40 text-[11px] backdrop-blur-md text-purple-200">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span className="font-mono tracking-wider">DEMO VIEWFINDER</span>
          </div>
        )}

        <div className="w-9" />
      </div>

      {/* Center AR Reticle & Targeting Brackets */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center pointer-events-none px-6">
        <div className="w-52 h-52 border-2 border-purple-400/40 rounded-2xl relative flex items-center justify-center animate-pulse">
          {/* Corner crosshairs */}
          <span className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-purple-400" />
          <span className="absolute -top-1 -right-1 w-4 h-4 border-t-2 border-r-2 border-purple-400" />
          <span className="absolute -bottom-1 -left-1 w-4 h-4 border-b-2 border-l-2 border-purple-400" />
          <span className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-purple-400" />

          <div className="w-2.5 h-2.5 rounded-full bg-purple-400 shadow-[0_0_12px_rgba(168,85,247,0.9)]" />

          <div className="absolute -bottom-7 px-2.5 py-0.5 rounded-full bg-black/70 backdrop-blur-md text-[10px] text-purple-300 font-mono">
            HUD RETICLE • SIMULATED
          </div>
        </div>
      </div>

      {/* Bottom Shutter with Photo (left) & Video (right) */}
      <div className="relative z-10 p-6 bg-gradient-to-t from-black via-black/80 to-transparent flex flex-col items-center">
        <div className="flex items-center justify-between w-full max-w-xs px-2">
          {/* Left Option: Photo */}
          <button
            type="button"
            disabled={isRecording || isCapturing}
            onClick={() => setCaptureMode('photo')}
            className={`px-3.5 py-2 rounded-full text-xs font-semibold flex items-center space-x-1.5 transition-all active:scale-95 disabled:opacity-45 ${
              captureMode === 'photo'
                ? 'bg-purple-600 text-white shadow-[0_0_14px_rgba(168,85,247,0.6)] border border-purple-400/60'
                : 'bg-white/10 text-white/75 border border-white/10 hover:bg-white/20'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Photo</span>
          </button>

          {/* Center Capture Button */}
          <button
            type="button"
            onClick={handleCapture}
            disabled={isCapturing}
            aria-label={
              captureMode === 'video'
                ? isRecording
                  ? 'Stop recording video'
                  : 'Start recording video'
                : 'Capture photo'
            }
            className="w-18 h-18 rounded-full border-4 border-white p-1 flex items-center justify-center transition-transform active:scale-90 shadow-[0_0_20px_rgba(168,85,247,0.5)] shrink-0"
          >
            <div
              className={`w-full h-full rounded-full transition-all flex items-center justify-center ${
                flashSuccess
                  ? 'bg-emerald-500'
                  : captureMode === 'video'
                  ? 'bg-red-500 hover:bg-red-400'
                  : 'bg-purple-500 hover:bg-purple-400'
              }`}
            >
              {flashSuccess ? (
                <Check className="w-7 h-7 text-white stroke-[3]" />
              ) : captureMode === 'video' ? (
                isRecording ? (
                  <span className="w-5 h-5 rounded-sm bg-white" />
                ) : (
                  <Video className="w-7 h-7 text-white stroke-[2.2]" />
                )
              ) : (
                <Camera className="w-7 h-7 text-white stroke-[2.2]" />
              )}
            </div>
          </button>

          {/* Right Option: Video */}
          <button
            type="button"
            disabled={isRecording || isCapturing}
            onClick={() => setCaptureMode('video')}
            className={`px-3.5 py-2 rounded-full text-xs font-semibold flex items-center space-x-1.5 transition-all active:scale-95 disabled:opacity-45 ${
              captureMode === 'video'
                ? 'bg-purple-600 text-white shadow-[0_0_14px_rgba(168,85,247,0.6)] border border-purple-400/60'
                : 'bg-white/10 text-white/75 border border-white/10 hover:bg-white/20'
            }`}
          >
            <Video className="w-3.5 h-3.5" />
            <span>Video</span>
          </button>
        </div>
      </div>
    </div>
  );
};
