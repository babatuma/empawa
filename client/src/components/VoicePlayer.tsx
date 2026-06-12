import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Play, Pause, Volume2, VolumeX } from 'lucide-react';
import { useDataAwareComponent } from '@/hooks/useDataAwareComponent';

interface VoicePlayerProps {
  audioUrl: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showWaveform?: boolean;
}

export function VoicePlayer({ 
  audioUrl, 
  className = '', 
  size = 'md',
  showWaveform = false
}: VoicePlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { dataAware } = useDataAwareComponent();
  const shouldOptimize = !dataAware.enableRichFeatures;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return {
          button: 'w-6 h-6',
          icon: 'w-3 h-3',
          text: 'text-xs',
          padding: 'p-2'
        };
      case 'lg':
        return {
          button: 'w-12 h-12',
          icon: 'w-6 h-6',
          text: 'text-base',
          padding: 'p-4'
        };
      default: // md
        return {
          button: 'w-8 h-8',
          icon: 'w-4 h-4',
          text: 'text-sm',
          padding: 'p-3'
        };
    }
  };

  const sizeClasses = getSizeClasses();

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleLoadedMetadata = () => {
      setDuration(audio.duration);
      setIsLoaded(true);
    };

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    const handleError = () => {
      setHasError(true);
      setIsLoaded(false);
    };

    const handlePause = () => {
      setIsPlaying(false);
    };

    const handlePlay = () => {
      setIsPlaying(true);
    };

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('play', handlePlay);

    return () => {
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('play', handlePlay);
    };
  }, [audioUrl]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio || hasError) return;

    if (isPlaying) {
      audio.pause();
    } else {
      audio.play().catch(() => {
        setHasError(true);
      });
    }
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    
    audio.muted = !audio.muted;
    setIsMuted(audio.muted);
  };

  const handleProgressClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const percentage = clickX / rect.width;
    const newTime = percentage * duration;
    
    audio.currentTime = newTime;
    setCurrentTime(newTime);
  };

  if (hasError) {
    return (
      <div className={`flex items-center gap-2 text-muted-foreground ${sizeClasses.text} ${className}`}>
        <VolumeX className={sizeClasses.icon} />
        <span>Voice not available</span>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className={`flex items-center gap-2 text-muted-foreground ${sizeClasses.text} ${className}`}>
        <div className={`${sizeClasses.button} rounded-full bg-muted animate-pulse`} />
        <span>Loading voice...</span>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {/* Hidden audio element */}
      <audio
        ref={audioRef}
        src={audioUrl}
        preload={shouldOptimize ? "none" : "metadata"}
      />

      {/* Play/Pause Button */}
      <Button
        variant="outline"
        size="sm"
        onClick={togglePlay}
        className={`${sizeClasses.button} rounded-full bg-green-100 hover:bg-green-200 border-green-300 text-green-700 dark:bg-green-900 dark:hover:bg-green-800 dark:border-green-700 dark:text-green-300`}
        data-testid="voice-play-button"
      >
        {isPlaying ? (
          <Pause className={sizeClasses.icon} />
        ) : (
          <Play className={`${sizeClasses.icon} ml-0.5`} />
        )}
      </Button>

      {/* Progress & Time Info */}
      <div className="flex-1 min-w-0">
        {/* Progress Bar */}
        <div 
          className="w-full h-2 bg-muted rounded-full cursor-pointer mb-1"
          onClick={handleProgressClick}
        >
          <div 
            className="h-full bg-green-500 rounded-full transition-all duration-150"
            style={{ width: duration > 0 ? `${(currentTime / duration) * 100}%` : '0%' }}
          />
        </div>

        {/* Time Display */}
        <div className={`flex justify-between items-center ${sizeClasses.text} text-muted-foreground`}>
          <span>{formatTime(currentTime)}</span>
          {size !== 'sm' && (
            <div className="flex items-center gap-1">
              <span className="text-green-600 dark:text-green-400">🇬🇭</span>
              <span className="text-xs">Traditional market voice</span>
            </div>
          )}
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Mute Button (for larger sizes) */}
      {size === 'lg' && (
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleMute}
          className="text-muted-foreground hover:text-foreground"
          data-testid="voice-mute-button"
        >
          {isMuted ? (
            <VolumeX className={sizeClasses.icon} />
          ) : (
            <Volume2 className={sizeClasses.icon} />
          )}
        </Button>
      )}

      {/* Ghana Flag Badge (for small size) */}
      {size === 'sm' && (
        <Badge variant="secondary" className="text-xs">
          🇬🇭
        </Badge>
      )}
    </div>
  );
}