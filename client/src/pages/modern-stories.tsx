import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Heart, Share2, MessageCircle, Send, MoreHorizontal, X, Volume2, VolumeX } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";

interface Story {
  id: number;
  mediaUrl: string;
  isVideo: boolean;
  duration: number;
  createdAt: string;
  views: number;
  likes: number;
}

interface Channel {
  id: number;
  name: string;
  handle: string;
  avatar: string;
  isVerified: boolean;
  isViewed: boolean;
  stories: Story[];
}

function StoryProgressBar({ 
  stories, 
  currentIndex, 
  progress, 
  onStoryChange 
}: { 
  stories: Story[], 
  currentIndex: number, 
  progress: number,
  onStoryChange: (index: number) => void 
}) {
  return (
    <div className="flex space-x-1 mb-4">
      {stories.map((_, index) => (
        <div
          key={index}
          className="flex-1 h-1 bg-white/30 rounded-full overflow-hidden cursor-pointer"
          onClick={() => onStoryChange(index)}
        >
          <motion.div
            className="h-full bg-white rounded-full"
            initial={{ width: index < currentIndex ? "100%" : "0%" }}
            animate={{ 
              width: index < currentIndex ? "100%" : 
                     index === currentIndex ? `${progress}%` : "0%" 
            }}
            transition={{ duration: 0.1 }}
          />
        </div>
      ))}
    </div>
  );
}

function StoryViewer({ 
  channel, 
  onClose, 
  onNext, 
  onPrevious 
}: { 
  channel: Channel, 
  onClose: () => void,
  onNext: () => void,
  onPrevious: () => void 
}) {
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [showComments, setShowComments] = useState(false);
  const [comment, setComment] = useState("");
  const progressRef = useRef<NodeJS.Timeout | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const currentStory = channel.stories[currentStoryIndex];
  const storyDuration = currentStory?.duration || 5000; // 5 seconds default

  useEffect(() => {
    if (!isPaused && currentStory) {
      progressRef.current = setInterval(() => {
        setProgress(prev => {
          const newProgress = prev + (100 / (storyDuration / 100));
          if (newProgress >= 100) {
            if (currentStoryIndex < channel.stories.length - 1) {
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
  }, [currentStoryIndex, isPaused, storyDuration, channel.stories.length, onNext]);

  const handleStoryChange = (index: number) => {
    setCurrentStoryIndex(index);
    setProgress(0);
  };

  const handleTap = (side: 'left' | 'right') => {
    if (side === 'left') {
      if (currentStoryIndex > 0) {
        setCurrentStoryIndex(currentStoryIndex - 1);
        setProgress(0);
      } else {
        onPrevious();
      }
    } else {
      if (currentStoryIndex < channel.stories.length - 1) {
        setCurrentStoryIndex(currentStoryIndex + 1);
        setProgress(0);
      } else {
        onNext();
      }
    }
  };

  const handleLongPress = () => {
    setIsPaused(true);
  };

  const handleRelease = () => {
    setIsPaused(false);
  };

  if (!currentStory) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="fixed inset-0 bg-black z-50 flex items-center justify-center"
    >
      {/* Story Content */}
      <div className="relative w-full max-w-sm h-full">
        {/* Background Media */}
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
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
        </div>

        {/* Top Bar */}
        <div className="absolute top-0 left-0 right-0 p-4 z-40">
          <StoryProgressBar
            stories={channel.stories}
            currentIndex={currentStoryIndex}
            progress={progress}
            onStoryChange={handleStoryChange}
          />
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Avatar className="w-10 h-10 border-2 border-white">
                <AvatarFallback className="bg-ghana-green text-white">
                  {channel.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="flex items-center space-x-1">
                  <span className="text-white font-medium">@{channel.handle}</span>
                  {channel.isVerified && (
                    <span className="text-blue-400">✓</span>
                  )}
                </div>
                <span className="text-white/80 text-sm">
                  {Math.floor(Math.random() * 60) + 1}m ago
                </span>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              {currentStory.isVideo && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-white hover:bg-white/20 rounded-full"
                  onClick={() => setIsMuted(!isMuted)}
                >
                  {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                className="text-white hover:bg-white/20 rounded-full"
              >
                <MoreHorizontal className="w-5 h-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="text-white hover:bg-white/20 rounded-full"
                onClick={onClose}
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Tap Areas */}
        <div className="absolute inset-0 flex">
          <div
            className="flex-1 z-30"
            onClick={() => handleTap('left')}
            onMouseDown={handleLongPress}
            onMouseUp={handleRelease}
            onTouchStart={handleLongPress}
            onTouchEnd={handleRelease}
          />
          <div
            className="flex-1 z-30"
            onClick={() => handleTap('right')}
            onMouseDown={handleLongPress}
            onMouseUp={handleRelease}
            onTouchStart={handleLongPress}
            onTouchEnd={handleRelease}
          />
        </div>

        {/* Bottom Actions */}
        <div className="absolute bottom-0 left-0 right-0 p-4 z-40">
          <div className="flex items-center space-x-4 mb-4">
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/20 rounded-full"
            >
              <Heart className="w-6 h-6" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/20 rounded-full"
              onClick={() => setShowComments(true)}
            >
              <MessageCircle className="w-6 h-6" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/20 rounded-full"
            >
              <Share2 className="w-6 h-6" />
            </Button>
          </div>

          {/* Reply Input */}
          <div className="flex items-center space-x-2">
            <Input
              placeholder="Send message..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="flex-1 bg-white/10 border-white/20 text-white placeholder:text-white/60 rounded-full"
              onFocus={() => setIsPaused(true)}
              onBlur={() => setIsPaused(false)}
            />
            <Button
              size="icon"
              className="bg-ghana-green hover:bg-ghana-green/90 rounded-full"
              disabled={!comment.trim()}
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Comments Modal */}
      <AnimatePresence>
        {showComments && (
          <motion.div
            initial={{ opacity: 0, y: "100%" }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: "100%" }}
            className="absolute inset-x-0 bottom-0 bg-white rounded-t-3xl p-6 max-h-[60vh] overflow-y-auto z-50"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto mb-4" />
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">Comments</h3>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowComments(false)}
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
            <div className="space-y-4">
              <p className="text-gray-500 text-center py-8">No comments yet</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function ModernStories() {
  const [selectedChannelIndex, setSelectedChannelIndex] = useState<number | null>(null);

  // Mock channels data
  const channels: Channel[] = [
    {
      id: 1,
      name: "Ama's Fashion",
      handle: "amasfashion",
      avatar: "/api/placeholder/100/100",
      isVerified: true,
      isViewed: false,
      stories: [
        {
          id: 1,
          mediaUrl: "/api/placeholder/400/700",
          isVideo: false,
          duration: 5000,
          createdAt: "2024-08-26T10:00:00Z",
          views: 234,
          likes: 45
        },
        {
          id: 2,
          mediaUrl: "/api/placeholder/400/700",
          isVideo: true,
          duration: 8000,
          createdAt: "2024-08-26T11:00:00Z",
          views: 189,
          likes: 32
        }
      ]
    },
    {
      id: 2,
      name: "TechHub Ghana",
      handle: "techhubgh",
      avatar: "/api/placeholder/100/100",
      isVerified: true,
      isViewed: true,
      stories: [
        {
          id: 3,
          mediaUrl: "/api/placeholder/400/700",
          isVideo: false,
          duration: 6000,
          createdAt: "2024-08-26T09:30:00Z",
          views: 567,
          likes: 78
        }
      ]
    }
  ];

  const handleNext = () => {
    if (selectedChannelIndex !== null && selectedChannelIndex < channels.length - 1) {
      setSelectedChannelIndex(selectedChannelIndex + 1);
    } else {
      setSelectedChannelIndex(null);
    }
  };

  const handlePrevious = () => {
    if (selectedChannelIndex !== null && selectedChannelIndex > 0) {
      setSelectedChannelIndex(selectedChannelIndex - 1);
    } else {
      setSelectedChannelIndex(null);
    }
  };

  const selectedChannel = selectedChannelIndex !== null ? channels[selectedChannelIndex] : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-black to-indigo-900">
      <div className="p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Link href="/">
            <Button variant="ghost" size="icon" className="text-white hover:bg-white/10 rounded-full">
              <ArrowLeft className="w-6 h-6" />
            </Button>
          </Link>
          <h1 className="text-2xl font-bold text-white">Stories</h1>
          <div className="w-10" />
        </div>

        {/* Stories Grid */}
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-white mb-4">Recent Stories</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {channels.map((channel, index) => (
                <motion.div
                  key={channel.id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="cursor-pointer"
                  onClick={() => setSelectedChannelIndex(index)}
                >
                  <div className="relative">
                    <div
                      className="aspect-[9/16] rounded-2xl overflow-hidden bg-cover bg-center border-4"
                      style={{
                        backgroundImage: `url(${channel.stories[0]?.mediaUrl})`,
                        borderColor: channel.isViewed ? '#6B7280' : '#10B981'
                      }}
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                      
                      {/* Channel Avatar */}
                      <div className="absolute top-3 left-3">
                        <Avatar className="w-8 h-8 border-2 border-white">
                          <AvatarFallback className="bg-ghana-green text-white text-xs">
                            {channel.name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                      </div>

                      {/* Channel Info */}
                      <div className="absolute bottom-3 left-3 right-3">
                        <div className="flex items-center space-x-1 mb-1">
                          <span className="text-white font-medium text-sm">@{channel.handle}</span>
                          {channel.isVerified && (
                            <span className="text-blue-400 text-xs">✓</span>
                          )}
                        </div>
                        <div className="text-white/80 text-xs">
                          {channel.stories.length} {channel.stories.length === 1 ? 'story' : 'stories'}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Story Viewer */}
      <AnimatePresence>
        {selectedChannel && (
          <StoryViewer
            channel={selectedChannel}
            onClose={() => setSelectedChannelIndex(null)}
            onNext={handleNext}
            onPrevious={handlePrevious}
          />
        )}
      </AnimatePresence>
    </div>
  );
}