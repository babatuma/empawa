import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { 
  ArrowLeft, 
  MoreHorizontal, 
  Send,
  Heart,
  Plus,
  X,
  Volume2,
  VolumeX
} from "lucide-react";

interface WhatsAppStory {
  id: number;
  mediaUrl: string;
  isVideo: boolean;
  duration: number;
  timestamp: string;
}

interface WhatsAppContact {
  id: number;
  name: string;
  phone: string;
  avatar: string;
  isOnline: boolean;
  lastSeen: string;
  stories: WhatsAppStory[];
  hasNewStory: boolean;
}

function WhatsAppStoryViewer({ 
  contact, 
  onClose, 
  onNext, 
  onPrevious 
}: { 
  contact: WhatsAppContact;
  onClose: () => void;
  onNext: () => void;
  onPrevious: () => void;
}) {
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [message, setMessage] = useState("");
  const progressRef = useRef<NodeJS.Timeout | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const currentStory = contact.stories[currentStoryIndex];
  const storyDuration = currentStory?.duration || 5000;

  useEffect(() => {
    if (!isPaused && currentStory) {
      progressRef.current = setInterval(() => {
        setProgress(prev => {
          const newProgress = prev + (100 / (storyDuration / 100));
          if (newProgress >= 100) {
            if (currentStoryIndex < contact.stories.length - 1) {
              setCurrentStoryIndex(currentStoryIndex + 1);
              return 0;
            } else {
              onNext();
              return 100;
            }
          }
          return newProgress;
        });
      }, 100);
    }

    return () => {
      if (progressRef.current) {
        clearInterval(progressRef.current);
      }
    };
  }, [currentStoryIndex, isPaused, storyDuration, contact.stories.length, onNext]);

  const handleTap = (side: 'left' | 'right') => {
    if (side === 'left') {
      if (currentStoryIndex > 0) {
        setCurrentStoryIndex(currentStoryIndex - 1);
        setProgress(0);
      } else {
        onPrevious();
      }
    } else {
      if (currentStoryIndex < contact.stories.length - 1) {
        setCurrentStoryIndex(currentStoryIndex + 1);
        setProgress(0);
      } else {
        onNext();
      }
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    
    if (hours < 1) return "now";
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  if (!currentStory) return null;

  return (
    <div className="fixed inset-0 bg-black z-50">
      {/* Story Progress Bars */}
      <div className="absolute top-2 left-4 right-4 flex space-x-1 z-40">
        {contact.stories.map((_, index) => (
          <div
            key={index}
            className="flex-1 h-0.5 bg-white/30 rounded-full overflow-hidden"
          >
            <div
              className="h-full bg-white rounded-full transition-all duration-100"
              style={{
                width: index < currentStoryIndex ? "100%" : 
                       index === currentStoryIndex ? `${progress}%` : "0%"
              }}
            />
          </div>
        ))}
      </div>

      {/* Header */}
      <div className="absolute top-8 left-4 right-4 flex items-center justify-between z-40">
        <div className="flex items-center space-x-3">
          <Avatar className="w-8 h-8 border border-white">
            <AvatarImage src={contact.avatar} />
            <AvatarFallback className="bg-ghana-green text-white text-xs">
              {contact.name.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="text-white font-medium text-sm">{contact.name}</div>
            <div className="text-white/80 text-xs">{formatTime(currentStory.timestamp)}</div>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          {currentStory.isVideo && (
            <Button
              variant="ghost"
              size="icon"
              className="w-8 h-8 text-white hover:bg-white/20 rounded-full"
              onClick={() => setIsMuted(!isMuted)}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="w-8 h-8 text-white hover:bg-white/20 rounded-full"
          >
            <MoreHorizontal className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="w-8 h-8 text-white hover:bg-white/20 rounded-full"
            onClick={onClose}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Story Content */}
      <div className="absolute inset-0">
        {currentStory.isVideo ? (
          <video
            ref={videoRef}
            src={currentStory.mediaUrl}
            className="w-full h-full object-cover"
            autoPlay
            loop
            muted={isMuted}
            playsInline
          />
        ) : (
          <img
            src={currentStory.mediaUrl}
            alt="Story"
            className="w-full h-full object-cover"
          />
        )}
      </div>

      {/* Tap Areas */}
      <div className="absolute inset-0 flex">
        <div
          className="w-1/2 h-full"
          onClick={() => handleTap('left')}
          onMouseDown={() => setIsPaused(true)}
          onMouseUp={() => setIsPaused(false)}
          onTouchStart={() => setIsPaused(true)}
          onTouchEnd={() => setIsPaused(false)}
        />
        <div
          className="w-1/2 h-full"
          onClick={() => handleTap('right')}
          onMouseDown={() => setIsPaused(true)}
          onMouseUp={() => setIsPaused(false)}
          onTouchStart={() => setIsPaused(true)}
          onTouchEnd={() => setIsPaused(false)}
        />
      </div>

      {/* Reply Input */}
      <div className="absolute bottom-4 left-4 right-4 z-40">
        <div className="flex items-center space-x-2">
          <Input
            placeholder="Reply to story..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="flex-1 bg-white/10 border-white/20 text-white placeholder:text-white/60 rounded-full h-10"
            onFocus={() => setIsPaused(true)}
            onBlur={() => setIsPaused(false)}
          />
          <Button
            size="icon"
            className="w-10 h-10 bg-green-500 hover:bg-green-600 rounded-full"
            disabled={!message.trim()}
            onClick={() => {
              if (message.trim()) {
                alert(`Message sent to ${contact.name}: "${message}"`);
                setMessage("");
              }
            }}
          >
            <Send className="w-4 h-4" />
          </Button>
          <Button
            size="icon"
            className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full text-white"
            onClick={() => {
              alert(`❤️ reacted to ${contact.name}'s story!`);
            }}
          >
            <Heart className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function WhatsAppStories() {
  const [selectedContactIndex, setSelectedContactIndex] = useState<number | null>(null);

  // Mock WhatsApp contacts with stories
  const contacts: WhatsAppContact[] = [
    {
      id: 1,
      name: "Ama's Fashion",
      phone: "+233 24 123 4567",
      avatar: "/api/placeholder/100/100",
      isOnline: true,
      lastSeen: "online",
      hasNewStory: true,
      stories: [
        {
          id: 1,
          mediaUrl: "/api/placeholder/400/800",
          isVideo: false,
          duration: 5000,
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() // 2 hours ago
        },
        {
          id: 2,
          mediaUrl: "/api/placeholder/400/800",
          isVideo: true,
          duration: 8000,
          timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString() // 1 hour ago
        }
      ]
    },
    {
      id: 2,
      name: "Kwame Electronics",
      phone: "+233 20 987 6543",
      avatar: "/api/placeholder/100/100",
      isOnline: false,
      lastSeen: "last seen 5 minutes ago",
      hasNewStory: true,
      stories: [
        {
          id: 3,
          mediaUrl: "/api/placeholder/400/800",
          isVideo: false,
          duration: 6000,
          timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString() // 30 minutes ago
        }
      ]
    },
    {
      id: 3,
      name: "Abena Textiles",
      phone: "+233 26 555 7890",
      avatar: "/api/placeholder/100/100",
      isOnline: true,
      lastSeen: "online",
      hasNewStory: false,
      stories: [
        {
          id: 4,
          mediaUrl: "/api/placeholder/400/800",
          isVideo: true,
          duration: 7000,
          timestamp: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString() // 20 hours ago
        }
      ]
    }
  ];

  const handleNext = () => {
    if (selectedContactIndex !== null && selectedContactIndex < contacts.length - 1) {
      setSelectedContactIndex(selectedContactIndex + 1);
    } else {
      setSelectedContactIndex(null);
    }
  };

  const handlePrevious = () => {
    if (selectedContactIndex !== null && selectedContactIndex > 0) {
      setSelectedContactIndex(selectedContactIndex - 1);
    } else {
      setSelectedContactIndex(null);
    }
  };

  const selectedContact = selectedContactIndex !== null ? contacts[selectedContactIndex] : null;

  return (
    <div className="min-h-screen bg-gray-900">
      {/* WhatsApp Header */}
      <div className="bg-gray-800 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:bg-gray-700 rounded-full"
            onClick={() => window.history.back()}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-white text-lg font-medium">Status</h1>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:bg-gray-700 rounded-full"
          >
            <MoreHorizontal className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* My Status */}
      <div className="bg-gray-800 px-4 py-3 border-b border-gray-700">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <Avatar className="w-12 h-12">
              <AvatarImage src="/api/placeholder/100/100" />
              <AvatarFallback className="bg-ghana-green text-white">
                Me
              </AvatarFallback>
            </Avatar>
            <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
              <Plus className="w-4 h-4 text-white" />
            </div>
          </div>
          <div className="flex-1">
            <div className="text-white font-medium">My status</div>
            <div className="text-gray-400 text-sm">Tap to add status update</div>
          </div>
        </div>
      </div>

      {/* Recent Updates */}
      <div className="px-4 py-3">
        <h2 className="text-gray-400 text-sm font-medium mb-3">Recent updates</h2>
        <div className="space-y-3">
          {contacts.map((contact, index) => (
            <div
              key={contact.id}
              className="flex items-center space-x-3 cursor-pointer hover:bg-gray-800 rounded-lg p-2 -m-2"
              onClick={() => setSelectedContactIndex(index)}
            >
              <div className="relative">
                <Avatar className={`w-12 h-12 ${contact.hasNewStory ? 'border-2 border-green-500' : 'border-2 border-gray-600'}`}>
                  <AvatarImage src={contact.avatar} />
                  <AvatarFallback className="bg-ghana-green text-white">
                    {contact.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                {contact.isOnline && (
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-gray-900"></div>
                )}
              </div>
              <div className="flex-1">
                <div className="text-white font-medium">{contact.name}</div>
                <div className="text-gray-400 text-sm">
                  {contact.stories[0] ? 
                    new Date(contact.stories[0].timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) :
                    contact.lastSeen
                  }
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Story Viewer */}
      {selectedContact && (
        <WhatsAppStoryViewer
          contact={selectedContact}
          onClose={() => setSelectedContactIndex(null)}
          onNext={handleNext}
          onPrevious={handlePrevious}
        />
      )}
    </div>
  );
}