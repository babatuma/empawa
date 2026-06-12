import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Mic, MicOff, Send, X, Play, Pause } from 'lucide-react';

interface VoiceRecorderProps {
  onSendVoiceNote: (audioBlob: Blob, duration: number) => void;
  onCancel: () => void;
  className?: string;
}

export function VoiceRecorder({ onSendVoiceNote, onCancel, className }: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Cleanup on unmount
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        
        // Stop all tracks to release microphone
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      // Start timer
      intervalRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Could not access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
  };

  const playRecording = () => {
    if (audioUrl && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const sendVoiceNote = () => {
    if (audioBlob) {
      onSendVoiceNote(audioBlob, recordingTime);
      resetRecorder();
    }
  };

  const cancelRecording = () => {
    if (isRecording) {
      stopRecording();
    }
    resetRecorder();
    onCancel();
  };

  const resetRecorder = () => {
    setAudioBlob(null);
    setRecordingTime(0);
    setIsPlaying(false);
    
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
    
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`bg-gray-900 rounded-2xl p-4 ${className}`}>
      {/* Hidden audio element for playback */}
      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          onEnded={() => setIsPlaying(false)}
          onPause={() => setIsPlaying(false)}
          preload="metadata"
        />
      )}

      <div className="flex items-center justify-between">
        {/* Cancel button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={cancelRecording}
          className="text-gray-400 hover:text-white hover:bg-gray-800 rounded-full"
          data-testid="voice-cancel"
        >
          <X className="w-5 h-5" />
        </Button>

        {/* Recording controls */}
        <div className="flex items-center space-x-4">
          {!audioBlob ? (
            // Recording phase
            <>
              <div className="text-white text-lg font-light">
                {formatTime(recordingTime)}
              </div>
              
              <Button
                variant="ghost"
                size="lg"
                onClick={isRecording ? stopRecording : startRecording}
                className={`rounded-full p-4 ${
                  isRecording 
                    ? 'bg-red-500 hover:bg-red-600 text-white' 
                    : 'bg-blue-500 hover:bg-blue-600 text-white'
                } ${isRecording ? 'animate-pulse' : ''}`}
                data-testid="voice-record-toggle"
              >
                {isRecording ? (
                  <MicOff className="w-6 h-6" />
                ) : (
                  <Mic className="w-6 h-6" />
                )}
              </Button>
            </>
          ) : (
            // Playback phase
            <>
              <div className="text-white text-lg font-light">
                {formatTime(recordingTime)}
              </div>
              
              <Button
                variant="ghost"
                size="lg"
                onClick={playRecording}
                className="rounded-full p-3 bg-gray-700 hover:bg-gray-600 text-white"
                data-testid="voice-play-toggle"
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5" />
                ) : (
                  <Play className="w-5 h-5" />
                )}
              </Button>
            </>
          )}
        </div>

        {/* Send button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={sendVoiceNote}
          disabled={!audioBlob}
          className={`rounded-full p-3 ${
            audioBlob 
              ? 'bg-green-500 hover:bg-green-600 text-white' 
              : 'bg-gray-700 text-gray-400'
          }`}
          data-testid="voice-send"
        >
          <Send className="w-5 h-5" />
        </Button>
      </div>

      {/* Recording hint */}
      {isRecording && (
        <div className="mt-3 text-center">
          <div className="text-gray-400 text-sm">🎙️ Recording... Tap to stop</div>
        </div>
      )}
      
      {/* Playback hint */}
      {audioBlob && !isRecording && (
        <div className="mt-3 text-center">
          <div className="text-gray-400 text-sm">▶️ Tap play to review • Tap send to deliver</div>
        </div>
      )}
    </div>
  );
}