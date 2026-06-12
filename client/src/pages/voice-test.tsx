import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TraditionalVoiceRecorder } from "@/components/TraditionalVoiceRecorder";
import { VoicePlayer } from "@/components/VoicePlayer";

export default function VoiceTest() {
  const [voiceUrl, setVoiceUrl] = useState<string | null>(null);

  const handleVoiceRecorded = (url: string) => {
    console.log("Voice recorded:", url);
    setVoiceUrl(url);
  };

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl text-center">
              🇬🇭 Traditional Market Voice Test
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Voice Recording Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">🎤 Record Voice Description</h3>
              <p className="text-muted-foreground">
                Test the voice recording feature that makes Empawa feel like a traditional Ghana market!
              </p>
              
              <TraditionalVoiceRecorder 
                onVoiceDescriptionSaved={handleVoiceRecorded}
              />
            </div>

            {/* Voice Playback Section */}
            {voiceUrl && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">🔊 Voice Playback</h3>
                <p className="text-muted-foreground">
                  This is how voice descriptions will appear on product cards:
                </p>
                
                <VoicePlayer 
                  audioUrl={voiceUrl} 
                  size="lg"
                  className="bg-green-50 dark:bg-green-950/50 p-4 rounded-lg border border-green-200 dark:border-green-800"
                />
              </div>
            )}

            {/* Test Instructions */}
            <div className="bg-blue-50 dark:bg-blue-950/50 p-4 rounded-lg">
              <h4 className="font-semibold mb-2">🧪 Test Instructions:</h4>
              <ol className="list-decimal list-inside space-y-1 text-sm">
                <li>Click "🎤 Record Voice Description" button</li>
                <li>Allow microphone permissions when prompted</li>
                <li>Speak for a few seconds (describe a product like at Kejetia Market)</li>
                <li>Click "Stop Recording"</li>
                <li>You should see the voice player appear below with Ghana styling</li>
              </ol>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}