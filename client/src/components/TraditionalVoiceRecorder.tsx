import { useState, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Mic, Play, Pause, Square, Upload, Loader2, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface TraditionalVoiceRecorderProps {
  onVoiceDescriptionSaved: (audioUrl: string) => void;
  maxDuration?: number; // in seconds
  className?: string;
}

export function TraditionalVoiceRecorder({ 
  onVoiceDescriptionSaved, 
  maxDuration = 60, // 60 seconds default - perfect for traditional market descriptions
  className 
}: TraditionalVoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  const { toast } = useToast();

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const startTimer = useCallback(() => {
    timerRef.current = setInterval(() => {
      setDuration(prev => {
        if (prev >= maxDuration) {
          stopRecording();
          return prev;
        }
        return prev + 1;
      });
    }, 1000);
  }, [maxDuration]);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 22050 // Optimized for voice, smaller file size
        } 
      });

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus' // Good compression for voice
      });
      
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start(1000); // Collect data every second
      setIsRecording(true);
      setDuration(0);
      startTimer();

      toast({
        title: "🎙️ Recording Started",
        description: "Describe your product like you're at the market!",
      });

    } catch (error) {
      console.error('Error starting recording:', error);
      toast({
        title: "Microphone Access Required",
        description: "Please allow microphone access to record voice descriptions.",
        variant: "destructive",
      });
    }
  }, [startTimer, toast]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      stopTimer();

      toast({
        title: "🎉 Recording Complete",
        description: "Your voice description is ready!",
      });
    }
  }, [isRecording, stopTimer, toast]);

  const playRecording = useCallback(() => {
    if (audioUrl && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play();
        setIsPlaying(true);
      }
    }
  }, [audioUrl, isPlaying]);

  const saveVoiceDescription = useCallback(async () => {
    if (!audioUrl) return;

    setIsUploading(true);
    try {
      // Get upload URL from backend
      const uploadResponse = await fetch('/api/objects/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!uploadResponse.ok) {
        throw new Error('Failed to get upload URL');
      }

      const { uploadURL } = await uploadResponse.json();

      // Convert audio blob for upload
      const response = await fetch(audioUrl);
      const audioBlob = await response.blob();

      // Upload to object storage
      const uploadResult = await fetch(uploadURL, {
        method: 'PUT',
        body: audioBlob,
        headers: {
          'Content-Type': 'audio/webm',
        },
      });

      if (!uploadResult.ok) {
        throw new Error('Failed to upload audio');
      }

      // Convert presigned URL to our object path
      const audioPath = uploadURL.split('?')[0].replace('https://storage.googleapis.com', '');
      
      onVoiceDescriptionSaved(audioPath);
      
      toast({
        title: "🚀 Voice Description Saved",
        description: "Your traditional market voice is ready to help sell!",
      });

      // Clear recording state
      clearRecording();

    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Upload Failed",
        description: "Couldn't save your voice description. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  }, [audioUrl, onVoiceDescriptionSaved, toast]);

  const clearRecording = useCallback(() => {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
    setDuration(0);
    setIsPlaying(false);
    stopTimer();
  }, [audioUrl, stopTimer]);

  return (
    <Card className={`bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-950 dark:to-blue-950 border-green-200 dark:border-green-800 ${className}`}>
      <CardContent className="p-4 space-y-4">
        <div className="text-center">
          <h3 className="font-semibold text-green-800 dark:text-green-200 flex items-center justify-center gap-2">
            🇬🇭 <span>Voice Description</span>
          </h3>
          <p className="text-xs text-muted-foreground">
            Describe your product like you're selling at the market!
          </p>
        </div>

        {/* Recording Controls */}
        <div className="flex items-center justify-center gap-2">
          {!isRecording && !audioUrl && (
            <Button 
              onClick={startRecording}
              className="bg-green-600 hover:bg-green-700 text-white"
              size="lg"
              data-testid="button-start-voice-recording"
            >
              <Mic className="w-4 h-4 mr-2" />
              Start Recording
            </Button>
          )}

          {isRecording && (
            <Button 
              onClick={stopRecording}
              variant="destructive"
              size="lg"
              className="animate-pulse"
              data-testid="button-stop-voice-recording"
            >
              <Square className="w-4 h-4 mr-2" />
              Stop Recording
            </Button>
          )}

          {audioUrl && (
            <div className="flex gap-2">
              <Button 
                onClick={playRecording}
                variant="outline"
                size="sm"
                data-testid="button-play-voice-recording"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {isPlaying ? 'Pause' : 'Play'}
              </Button>
              
              <Button 
                onClick={saveVoiceDescription}
                disabled={isUploading}
                className="bg-blue-600 hover:bg-blue-700 text-white"
                size="sm"
                data-testid="button-save-voice-recording"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Save Voice
                  </>
                )}
              </Button>

              <Button 
                onClick={clearRecording}
                variant="ghost"
                size="sm"
                data-testid="button-clear-voice-recording"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>

        {/* Timer & Status */}
        <div className="text-center space-y-2">
          {(isRecording || audioUrl) && (
            <div className="flex items-center justify-center gap-4">
              <Badge variant={isRecording ? "destructive" : "secondary"}>
                {formatTime(duration)} / {formatTime(maxDuration)}
              </Badge>
              
              {isRecording && (
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-xs text-muted-foreground">Recording</span>
                </div>
              )}
            </div>
          )}

          {isRecording && (
            <p className="text-xs text-green-700 dark:text-green-300">
              💡 Talk naturally - like explaining to a friend at the market!
            </p>
          )}

          {audioUrl && !isUploading && (
            <p className="text-xs text-blue-700 dark:text-blue-300">
              ✨ Perfect! Now save your voice description to help customers.
            </p>
          )}
        </div>

        {/* Hidden audio element for playback */}
        {audioUrl && (
          <audio
            ref={audioRef}
            src={audioUrl}
            onEnded={() => setIsPlaying(false)}
            className="hidden"
          />
        )}
      </CardContent>
    </Card>
  );
}