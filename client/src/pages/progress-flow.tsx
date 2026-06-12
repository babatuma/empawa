import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { 
  Trophy, 
  TrendingUp,
  Calendar,
  ArrowLeft,
  Star,
  Share2,
  Gift,
  Target,
  Coins,
  Camera,
  Award,
  CheckCircle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  progress: number;
  target: number;
  reward: string;
}

interface SavingsData {
  today: number;
  week: number;
  month: number;
  total: number;
  streak: number;
  level: number;
  coinsEarned: number;
}

export default function ProgressFlow() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [step, setStep] = useState(3); // Default to progress dashboard
  const [activeTab, setActiveTab] = useState('progress'); // Sub-tab within TRACK
  const [product, setProduct] = useState('');
  const [paidPrice, setPaidPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [location, setLocationName] = useState('');
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().split('T')[0]); // Today by default

  // Handle URL parameters for direct tab navigation
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const tabParam = urlParams.get('tab');
    if (tabParam && ['progress', 'alerts', 'orders', 'achievements', 'log'].includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, []);

  // Smart reminder system for daily logging
  const [showReminder, setShowReminder] = useState(false);
  const [lastLoggingDate, setLastLoggingDate] = useState('');

  useEffect(() => {
    // Check when user last logged a purchase
    const lastLog = localStorage.getItem('lastPurchaseLog');
    const today = new Date().toISOString().split('T')[0];
    
    if (lastLog) {
      setLastLoggingDate(lastLog);
      const daysSinceLastLog = Math.floor((new Date().getTime() - new Date(lastLog).getTime()) / (1000 * 3600 * 24));
      
      // Show reminder if haven't logged in 2+ days
      if (daysSinceLastLog >= 2) {
        setShowReminder(true);
      }
    } else {
      // New user - show gentle encouragement
      setShowReminder(true);
    }
  }, []);

  // Sample savings data
  const savingsData: SavingsData = {
    today: 12,
    week: 45,
    month: 180,
    total: 840,
    streak: 7,
    level: 8,
    coinsEarned: 156
  };

  // Sample achievements
  const achievements: Achievement[] = [
    {
      id: '1',
      title: 'First Saver',
      description: 'Save your first ₵10',
      icon: '🎯',
      unlocked: true,
      progress: 10,
      target: 10,
      reward: '10 coins'
    },
    {
      id: '2',
      title: 'Smart Shopper',
      description: 'Save ₵100 in a month',
      icon: '🛍️',
      unlocked: true,
      progress: 180,
      target: 100,
      reward: '50 coins'
    },
    {
      id: '3',
      title: 'Streak Master',
      description: 'Save money 7 days in a row',
      icon: '🔥',
      unlocked: true,
      progress: 7,
      target: 7,
      reward: '25 coins'
    },
    {
      id: '4',
      title: 'Community Helper',
      description: 'Share 5 deals with others',
      icon: '👥',
      unlocked: false,
      progress: 3,
      target: 5,
      reward: '30 coins'
    },
    {
      id: '5',
      title: 'Super Saver',
      description: 'Save ₵500 total',
      icon: '💰',
      unlocked: false,
      progress: 340,
      target: 500,
      reward: '100 coins'
    }
  ];

  const logPurchase = () => {
    if (product && paidPrice && originalPrice) {
      const savings = parseFloat(originalPrice) - parseFloat(paidPrice);
      const isToday = purchaseDate === new Date().toISOString().split('T')[0];
      
      // Clear form but keep date for next entry
      setProduct('');
      setPaidPrice('');
      setOriginalPrice('');
      setLocationName('');
      
      // Update last logging date for smart reminders
      localStorage.setItem('lastPurchaseLog', purchaseDate);
      setLastLoggingDate(purchaseDate);
      setShowReminder(false);
      
      // Show instant feedback with date awareness
      toast({
        title: isToday ? "🎉 Purchase Logged!" : "📅 Past Purchase Added!",
        description: isToday 
          ? `You saved ₵${savings.toFixed(2)} on ${product}! +10 coins earned`
          : `Added ${product} purchase from ${new Date(purchaseDate).toLocaleDateString()}. You saved ₵${savings.toFixed(2)}! +5 coins earned`
      });
    }
  };

  const calculateSavings = () => {
    const savings = parseFloat(originalPrice) - parseFloat(paidPrice);
    return Math.max(0, savings);
  };

  const shareAchievement = () => {
    const savings = calculateSavings();
    toast({
      title: "📤 Achievement shared!",
      description: `Your ₵${savings.toFixed(2)} savings story inspired others!`
    });
  };

  const viewTrends = () => {
    setStep(3);
  };

  const earnedCoinsToday = () => {
    const savings = calculateSavings();
    return Math.floor(savings * 2); // 2 coins per cedis saved
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-md mx-auto">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-green-500 to-teal-600 text-white p-4">
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-white hover:bg-white/20 p-2"
              onClick={() => step === 1 ? setLocation('/instant-buyer-home') : setStep(step - 1)}
              data-testid="back-button"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold flex items-center gap-2">
                <Trophy className="w-5 h-5" />
                Track
              </h1>
              <p className="text-green-100 text-sm">
                Your savings progress and achievements
              </p>
            </div>
          </div>
        </div>

        {/* Smart Daily Reminder Banner - Core Revenue Driver */}
        {showReminder && (
          <div className="mx-4 mt-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl p-4 shadow-lg animate-pulse">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3">
                <div className="text-2xl">⏰</div>
                <div>
                  <h3 className="font-bold text-lg">Keep Your Streak Alive!</h3>
                  <p className="text-amber-100 text-sm">
                    {lastLoggingDate 
                      ? `Last logged: ${new Date(lastLoggingDate).toLocaleDateString()}. Log today to earn bonus coins!`
                      : "Start building your shopping profile by logging your first purchase!"
                    }
                  </p>
                </div>
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowReminder(false)}
                className="text-white hover:bg-white/20 p-1 h-auto"
                data-testid="dismiss-reminder"
              >
                ✕
              </Button>
            </div>
            <Button 
              className="mt-3 bg-white text-amber-600 hover:bg-amber-50 font-semibold w-full shadow-md"
              onClick={() => setActiveTab('log')}
              data-testid="quick-log-from-reminder"
            >
              📝 Log Purchase Now & Earn Coins
            </Button>
          </div>
        )}

        {step === 1 && (
          /* STEP 1: LOG PURCHASE */
          <div className="p-6 space-y-6">
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Camera className="w-5 h-5 text-blue-500" />
                  Purchase Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Product Name
                  </label>
                  <Input
                    placeholder="e.g., Rice (1kg)"
                    value={product}
                    onChange={(e) => setProduct(e.target.value)}
                    className="h-12 text-lg"
                    data-testid="product-input"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">
                      Price You Paid
                    </label>
                    <Input
                      placeholder="₵8.50"
                      value={paidPrice}
                      onChange={(e) => setPaidPrice(e.target.value)}
                      className="h-12 text-lg"
                      data-testid="paid-price-input"
                    />
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">
                      Original Price
                    </label>
                    <Input
                      placeholder="₵10.00"
                      value={originalPrice}
                      onChange={(e) => setOriginalPrice(e.target.value)}
                      className="h-12 text-lg"
                      data-testid="original-price-input"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Where did you shop?
                  </label>
                  <Input
                    placeholder="e.g., Kaneshie Market"
                    value={location}
                    onChange={(e) => setLocationName(e.target.value)}
                    className="h-12 text-lg"
                    data-testid="location-input"
                  />
                </div>

                <Button 
                  className="w-full h-16 text-xl bg-green-500 hover:bg-green-600 font-semibold"
                  onClick={logPurchase}
                  disabled={!product || !paidPrice || !originalPrice}
                  data-testid="log-purchase"
                >
                  <CheckCircle className="w-6 h-6 mr-3" />
                  Log My Purchase
                </Button>
              </CardContent>
            </Card>

            {/* Quick Stats Preview */}
            <Card className="bg-gradient-to-r from-green-50 to-teal-50 border-green-200">
              <CardContent className="p-4">
                <h3 className="font-semibold text-green-800 mb-3">Your Progress So Far</h3>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold text-green-600">₵{savingsData.week}</p>
                    <p className="text-xs text-green-700">This Week</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-green-600">{savingsData.streak}</p>
                    <p className="text-xs text-green-700">Day Streak</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-green-600">{savingsData.level}</p>
                    <p className="text-xs text-green-700">Level</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {step === 2 && (
          /* STEP 2: SAVINGS CELEBRATION */
          <div className="p-6 space-y-6">
            
            {/* Celebration Card */}
            <Card className="border-2 border-green-200 bg-gradient-to-r from-green-50 to-emerald-50">
              <CardContent className="p-8 text-center">
                <div className="text-6xl mb-4">🎉</div>
                <h2 className="text-3xl font-bold text-green-700 mb-2">
                  You Saved ₵{calculateSavings().toFixed(2)}!
                </h2>
                <p className="text-green-600 mb-4">
                  Great job on your {product} purchase at {location}
                </p>
                
                <div className="bg-white rounded-lg p-4 border border-green-200 mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-600">Original Price:</span>
                    <span className="text-gray-500 line-through">₵{originalPrice}</span>
                  </div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-600">You Paid:</span>
                    <span className="font-bold text-green-600">₵{paidPrice}</span>
                  </div>
                  <div className="border-t border-green-200 pt-2">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-green-700">Savings:</span>
                      <span className="font-bold text-green-600 text-xl">₵{calculateSavings().toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <Badge className="bg-yellow-100 text-yellow-800 text-lg px-4 py-2">
                  <Coins className="w-4 h-4 mr-2" />
                  +{earnedCoinsToday()} coins earned!
                </Badge>
              </CardContent>
            </Card>

            {/* Updated Stats */}
            <Card>
              <CardContent className="p-4">
                <h3 className="font-semibold mb-3">Updated Totals</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-blue-600">₵{savingsData.today + calculateSavings()}</p>
                    <p className="text-sm text-gray-600">Today</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-green-600">₵{savingsData.week + calculateSavings()}</p>
                    <p className="text-sm text-gray-600">This Week</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-purple-600">₵{savingsData.month + calculateSavings()}</p>
                    <p className="text-sm text-gray-600">This Month</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-orange-600">₵{savingsData.total + calculateSavings()}</p>
                    <p className="text-sm text-gray-600">All Time</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="space-y-3">
              <Button 
                className="w-full h-16 text-xl bg-blue-500 hover:bg-blue-600 font-semibold"
                onClick={shareAchievement}
                data-testid="share-achievement"
              >
                <Share2 className="w-6 h-6 mr-3" />
                Share This Win!
              </Button>
              
              <Button 
                variant="outline" 
                className="w-full h-12 border-2"
                onClick={viewTrends}
                data-testid="view-trends"
              >
                <TrendingUp className="w-4 h-4 mr-2" />
                View My Progress
              </Button>
            </div>
          </div>
        )}

        {step === 3 && (
          /* TRACK DASHBOARD WITH TOP TABS */
          <div>
            {/* TOP TAB NAVIGATION - ENHANCED */}
            <div className="bg-white border-b border-gray-100 px-4 sticky top-0 z-40 shadow-sm">
              <div className="flex space-x-1">
                {[
                  { id: 'progress', label: 'Progress', icon: '📊' },
                  { id: 'log', label: 'Log', icon: '🛒' },
                  { id: 'alerts', label: 'Alerts', icon: '🔔' },
                  { id: 'orders', label: 'Orders', icon: '📦' },
                  { id: 'achievements', label: 'Rewards', icon: '🏆' }
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative py-3 px-4 font-medium text-sm flex items-center gap-2 rounded-t-lg transition-all duration-200 ${
                      activeTab === tab.id
                        ? 'text-blue-600 bg-blue-50'
                        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                    }`}
                    data-testid={`tab-${tab.id}`}
                  >
                    <span className="text-base">{tab.icon}</span>
                    <span className="hidden sm:inline">{tab.label}</span>
                    {activeTab === tab.id && (
                      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500 rounded-full" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* TAB CONTENT - OPTIMIZED SPACING */}
            <div className="p-6 space-y-8">
              
              {/* PROGRESS TAB - OPTIMIZED HIERARCHY */}
              {activeTab === 'progress' && (
                <>
                  {/* CIRCULAR PROGRESS HERO - Uber-Inspired */}
                  <Card className="border-0 shadow-lg bg-white">
                    <CardContent className="p-8 text-center">
                      <div className="mb-6">
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">Smart Shopper Progress</h2>
                        <p className="text-gray-500">Level {savingsData.level} • Gold Status</p>
                      </div>
                      
                      {/* CIRCULAR PROGRESS INDICATOR */}
                      <div className="relative w-48 h-48 mx-auto mb-8">
                        <svg className="w-48 h-48 transform -rotate-90" viewBox="0 0 200 200">
                          {/* Background Circle */}
                          <circle
                            cx="100"
                            cy="100"
                            r="80"
                            fill="none"
                            stroke="#f3f4f6"
                            strokeWidth="16"
                          />
                          {/* Progress Circle */}
                          <circle
                            cx="100"
                            cy="100"
                            r="80"
                            fill="none"
                            stroke="url(#progressGradient)"
                            strokeWidth="16"
                            strokeLinecap="round"
                            strokeDasharray={`${2 * Math.PI * 80}`}
                            strokeDashoffset={`${2 * Math.PI * 80 * (1 - 0.78)}`}
                            className="transition-all duration-1000 ease-out"
                          />
                          {/* Gradient Definition */}
                          <defs>
                            <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                              <stop offset="0%" stopColor="#10b981" />
                              <stop offset="100%" stopColor="#f59e0b" />
                            </linearGradient>
                          </defs>
                        </svg>
                        
                        {/* Center Content */}
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <div className="text-4xl font-bold text-gray-900 mb-1">{savingsData.coinsEarned}</div>
                          <div className="text-gray-500 text-sm">of 200 coins</div>
                        </div>
                      </div>
                      
                      <div className="bg-gradient-to-r from-green-50 to-yellow-50 rounded-xl p-4 mb-6 border-2 border-green-200 relative overflow-hidden">
                        <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded-full text-xs font-bold animate-pulse">
                          {Math.floor(Math.random() * 8) + 4}h left!
                        </div>
                        <p className="text-green-800 font-bold text-lg flex items-center gap-2">
                          💰 Next ₵20 Mobile Money reward
                          <span className="text-red-600 animate-bounce">⚡</span>
                        </p>
                        <p className="text-green-600 text-sm mt-1 font-semibold">Only 44 more coins to unlock!</p>
                        <div className="mt-2 bg-green-200 rounded-full h-2">
                          <div className="bg-gradient-to-r from-green-500 to-yellow-500 h-2 rounded-full animate-pulse" style={{width: '78%'}}></div>
                        </div>
                      </div>

                      {/* Quick Stats */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                          <div className="text-2xl font-bold text-blue-600">{savingsData.streak}</div>
                          <div className="text-blue-600 text-xs font-medium">Day Streak</div>
                        </div>
                        <div className="bg-purple-50 rounded-lg p-3 border border-purple-200">
                          <div className="text-2xl font-bold text-purple-600">₵{savingsData.total}</div>
                          <div className="text-purple-600 text-xs font-medium">Total Saved</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* TIER PROGRESSION - Like Uber Gold/Platinum */}
                  <Card className="border-0 shadow-lg">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-bold text-gray-900">Unlock Diamond Status</h3>
                        <span className="text-sm text-gray-500">{savingsData.total} of ₵1,000 saved</span>
                      </div>
                      
                      <div className="bg-gradient-to-r from-amber-400 to-amber-500 rounded-xl p-1 mb-4">
                        <div className="bg-white rounded-lg p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-gradient-to-r from-amber-400 to-amber-500 rounded-lg flex items-center justify-center">
                              <span className="text-white font-bold text-sm">💎</span>
                            </div>
                            <span className="font-bold text-gray-900 text-lg">Gold Status</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="bg-gray-100 rounded-full h-3 mb-2">
                        <div className="bg-gradient-to-r from-amber-400 to-amber-500 rounded-full h-3" style={{width: '84%'}}></div>
                      </div>
                      <p className="text-gray-600 text-sm">₵160 more to unlock Diamond benefits</p>
                    </CardContent>
                  </Card>

                  {/* CURRENT LEVEL BENEFITS */}
                  <Card className="border-0 shadow-lg">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Star className="w-5 h-5 text-amber-500" />
                        Your Gold Benefits
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border-2 border-green-300 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center shadow-md">
                            <span className="text-white text-xl">⚡</span>
                          </div>
                          <div>
                            <h4 className="font-bold text-gray-900">Priority Price Alerts</h4>
                            <p className="text-gray-600 text-sm">Get notifications 2 hours before price drops</p>
                          </div>
                        </div>
                        <div className="bg-green-500 text-white px-3 py-1 rounded-full text-xs font-bold animate-pulse">
                          ACTIVE
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border-2 border-blue-300 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center shadow-md">
                            <span className="text-white text-xl">🎯</span>
                          </div>
                          <div>
                            <h4 className="font-bold text-gray-900">Smart Recommendations</h4>
                            <p className="text-gray-600 text-sm">AI-powered shopping suggestions based on your habits</p>
                          </div>
                        </div>
                        <div className="bg-blue-500 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                          <span className="animate-ping w-2 h-2 bg-white rounded-full"></span>
                          NEW
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border-2 border-purple-300 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
                        <div className="flex items-center gap-4 z-10">
                          <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full flex items-center justify-center shadow-md">
                            <span className="text-white text-xl">💰</span>
                          </div>
                          <div>
                            <h4 className="font-bold text-gray-900">2x Coin Multiplier</h4>
                            <p className="text-gray-600 text-sm">Earn double coins on weekend purchases</p>
                          </div>
                        </div>
                        <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-3 py-1 rounded-full text-xs font-bold animate-bounce">
                          2X WEEKEND
                        </div>
                        <div className="absolute -bottom-2 -right-2 w-16 h-16 bg-yellow-200 rounded-full opacity-20 animate-pulse"></div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* THIS WEEK'S PROGRESS - Enhanced */}
                  <Card className="border-0 shadow-sm">
                    <CardHeader className="pb-4">
                      <CardTitle className="flex items-center gap-3 text-xl">
                        <div className="p-2 bg-green-100 rounded-lg">
                          <TrendingUp className="w-5 h-5 text-green-600" />
                        </div>
                        This Week's Progress
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="space-y-4">
                        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => (
                          <div key={day} className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                            <div className="w-12 text-sm font-semibold text-gray-700">{day}</div>
                            <div className="flex-1 bg-gray-200 rounded-full h-3">
                              <div 
                                className={`h-3 rounded-full transition-all duration-500 ${
                                  i < 4 ? 'bg-gradient-to-r from-green-400 to-green-500 shadow-sm' : 
                                  i === 4 ? 'bg-gradient-to-r from-yellow-400 to-yellow-500 shadow-sm' : 'bg-gray-300'
                                }`}
                                style={{ width: i < 4 ? '100%' : i === 4 ? '60%' : '0%' }}
                              />
                            </div>
                            <div className={`text-sm font-medium w-12 ${
                              i < 4 ? 'text-green-600' : i === 4 ? 'text-yellow-600' : 'text-gray-500'
                            }`}>
                              {i < 4 ? '₵12' : i === 4 ? '₵7' : '₵0'}
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Savings Summary - Enhanced */}
                  <Card className="border-0 shadow-sm">
                    <CardHeader className="pb-4">
                      <CardTitle className="flex items-center gap-3 text-xl">
                        <div className="p-2 bg-blue-100 rounded-lg">
                          <Calendar className="w-5 h-5 text-blue-600" />
                        </div>
                        Savings Summary
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="grid grid-cols-1 gap-4">
                        <div className="flex justify-between items-center p-4 bg-gradient-to-r from-green-50 to-green-100 rounded-xl border border-green-200">
                          <div>
                            <span className="font-semibold text-gray-700">This Month</span>
                            <div className="text-xs text-green-600 mt-1">Target: ₵200</div>
                          </div>
                          <span className="font-bold text-2xl text-green-600">₵{savingsData.month}</span>
                        </div>
                        <div className="flex justify-between items-center p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl border border-blue-200">
                          <div>
                            <span className="font-semibold text-gray-700">Total Saved</span>
                            <div className="text-xs text-blue-600 mt-1">All time</div>
                          </div>
                          <span className="font-bold text-2xl text-blue-600">₵{savingsData.total}</span>
                        </div>
                        <div className="flex justify-between items-center p-4 bg-gradient-to-r from-purple-50 to-purple-100 rounded-xl border border-purple-200">
                          <div>
                            <span className="font-semibold text-gray-700">Weekly Average</span>
                            <div className="text-xs text-purple-600 mt-1">Past 12 weeks</div>
                          </div>
                          <span className="font-bold text-2xl text-purple-600">₵{Math.round(savingsData.total / 12)}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}

              {/* LOG PURCHASE TAB - CORE BUSINESS FEATURE */}
              {activeTab === 'log' && (
                <>
                  {/* Purchase Details Form */}
                  <Card className="border-0 shadow-lg">
                    <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg">
                      <CardTitle className="flex items-center gap-3 text-xl">
                        <div className="p-2 bg-white/20 rounded-lg">
                          <Camera className="w-5 h-5" />
                        </div>
                        Purchase Details
                      </CardTitle>
                      <p className="text-blue-100 mt-1">Track your smart shopping and earn rewards</p>
                    </CardHeader>
                    <CardContent className="p-6 space-y-6">
                      <div>
                        <label className="text-sm font-semibold text-gray-700 mb-3 block">
                          Product Name
                        </label>
                        <Input
                          placeholder="e.g., Rice (1kg)"
                          value={product}
                          onChange={(e) => setProduct(e.target.value)}
                          className="h-14 text-lg bg-gray-50 border-2 border-gray-200 focus:border-blue-500 rounded-xl"
                          data-testid="product-input"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-semibold text-gray-700 mb-3 block">
                            Price You Paid
                          </label>
                          <Input
                            placeholder="₵8.50"
                            value={paidPrice}
                            onChange={(e) => setPaidPrice(e.target.value)}
                            className="h-14 text-lg bg-gray-50 border-2 border-gray-200 focus:border-blue-500 rounded-xl"
                            data-testid="paid-price-input"
                          />
                        </div>
                        
                        <div>
                          <label className="text-sm font-semibold text-gray-700 mb-3 block">
                            Original Price
                          </label>
                          <Input
                            placeholder="₵10.00"
                            value={originalPrice}
                            onChange={(e) => setOriginalPrice(e.target.value)}
                            className="h-14 text-lg bg-gray-50 border-2 border-gray-200 focus:border-blue-500 rounded-xl"
                            data-testid="original-price-input"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-semibold text-gray-700 mb-3 block">
                            Where did you shop?
                          </label>
                          <Input
                            placeholder="e.g., Kaneshie Market"
                            value={location}
                            onChange={(e) => setLocationName(e.target.value)}
                            className="h-14 text-lg bg-gray-50 border-2 border-gray-200 focus:border-blue-500 rounded-xl"
                            data-testid="location-input"
                          />
                        </div>
                        
                        <div>
                          <label className="text-sm font-semibold text-gray-700 mb-3 block">
                            Purchase Date
                          </label>
                          <Input
                            type="date"
                            value={purchaseDate}
                            onChange={(e) => setPurchaseDate(e.target.value)}
                            className="h-14 text-lg bg-gray-50 border-2 border-gray-200 focus:border-blue-500 rounded-xl"
                            data-testid="purchase-date-input"
                          />
                        </div>
                      </div>

                      {/* Smart Reminder for Retroactive Logging */}
                      {purchaseDate !== new Date().toISOString().split('T')[0] && (
                        <div className="bg-yellow-50 border-2 border-dashed border-yellow-300 rounded-lg p-4">
                          <div className="flex items-center gap-2 text-yellow-800">
                            <span className="text-lg">⏰</span>
                            <p className="text-sm font-medium">
                              Logging past purchases? Great habit! This helps build your complete shopping profile for better recommendations.
                            </p>
                          </div>
                        </div>
                      )}

                      <Button 
                        className="w-full h-16 text-xl bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 font-bold shadow-lg rounded-xl"
                        onClick={logPurchase}
                        disabled={!product || !paidPrice || !originalPrice}
                        data-testid="log-purchase"
                      >
                        <CheckCircle className="w-6 h-6 mr-3" />
                        Log My Purchase
                      </Button>
                    </CardContent>
                  </Card>

                  {/* Quick Progress Preview - Matches your image */}
                  <Card className="border-2 border-green-200 bg-gradient-to-r from-green-50 to-emerald-50">
                    <CardContent className="p-6">
                      <h3 className="font-bold text-green-800 mb-4 text-lg">Your Progress So Far</h3>
                      <div className="grid grid-cols-3 gap-6 text-center">
                        <div className="space-y-2">
                          <div className="text-3xl font-bold text-green-600">₵{savingsData.week}</div>
                          <div className="text-sm font-medium text-green-700">This Week</div>
                        </div>
                        <div className="space-y-2">
                          <div className="text-3xl font-bold text-green-600">{savingsData.streak}</div>
                          <div className="text-sm font-medium text-green-700">Day Streak</div>
                        </div>
                        <div className="space-y-2">
                          <div className="text-3xl font-bold text-green-600">{savingsData.level}</div>
                          <div className="text-sm font-medium text-green-700">Level</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Why Log Purchases - Business Value */}
                  <Card className="border-0 bg-gradient-to-r from-yellow-50 to-orange-50">
                    <CardContent className="p-6">
                      <h4 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <span className="text-lg">⭐</span>
                        Why Log Your Purchases?
                      </h4>
                      <div className="space-y-3 text-sm text-gray-700">
                        <div className="flex items-start gap-3">
                          <span className="w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center text-xs font-bold mt-0.5">🏆</span>
                          <span><strong>Earn Rewards:</strong> Get coins and maintain your streak</span>
                        </div>
                        <div className="flex items-start gap-3">
                          <span className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-bold mt-0.5">📊</span>
                          <span><strong>Track Savings:</strong> See how much you're saving over time</span>
                        </div>
                        <div className="flex items-start gap-3">
                          <span className="w-6 h-6 bg-purple-500 text-white rounded-full flex items-center justify-center text-xs font-bold mt-0.5">🎯</span>
                          <span><strong>Smart Alerts:</strong> Get better price recommendations</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}

              {/* ALERTS TAB - Enhanced Empty State */}
              {activeTab === 'alerts' && (
                <>
                  <div className="text-center py-12">
                    <div className="mb-8">
                      <div className="mx-auto w-32 h-32 bg-gradient-to-br from-yellow-100 to-orange-100 rounded-full flex items-center justify-center mb-6 shadow-lg">
                        <div className="text-6xl">🔔</div>
                      </div>
                      <h3 className="text-2xl font-bold text-gray-800 mb-3">Stay Ahead of Price Drops</h3>
                      <p className="text-gray-600 text-lg max-w-md mx-auto leading-relaxed">
                        Get instant notifications when your favorite products go on sale. Never miss a great deal again!
                      </p>
                    </div>
                    
                    <div className="space-y-4 max-w-sm mx-auto">
                      <Button className="w-full h-14 text-lg bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 shadow-lg font-semibold">
                        🎯 Set Your First Alert
                      </Button>
                      <p className="text-sm text-gray-500">
                        Join 2,847 users already saving with smart alerts
                      </p>
                    </div>
                  </div>
                  
                  {/* How It Works */}
                  <Card className="border-0 bg-gradient-to-r from-blue-50 to-indigo-50">
                    <CardContent className="p-6">
                      <h4 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <span className="text-lg">✨</span>
                        How Price Alerts Work
                      </h4>
                      <div className="space-y-3 text-sm text-gray-600">
                        <div className="flex items-start gap-3">
                          <span className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-bold mt-0.5">1</span>
                          <span>Choose products you shop for regularly</span>
                        </div>
                        <div className="flex items-start gap-3">
                          <span className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-bold mt-0.5">2</span>
                          <span>Set your target price or percentage off</span>
                        </div>
                        <div className="flex items-start gap-3">
                          <span className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-bold mt-0.5">3</span>
                          <span>Get instant SMS + app notifications when prices drop</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}

              {/* ORDERS TAB - Enhanced Empty State */}
              {activeTab === 'orders' && (
                <>
                  <div className="text-center py-12">
                    <div className="mb-8">
                      <div className="mx-auto w-32 h-32 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full flex items-center justify-center mb-6 shadow-lg">
                        <div className="text-6xl">📦</div>
                      </div>
                      <h3 className="text-2xl font-bold text-gray-800 mb-3">Your Shopping Journey</h3>
                      <p className="text-gray-600 text-lg max-w-md mx-auto leading-relaxed">
                        Track all your purchases, deliveries, and build your shopping history for better deals.
                      </p>
                    </div>
                    
                    <div className="space-y-4 max-w-sm mx-auto">
                      <Button className="w-full h-14 text-lg bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 shadow-lg font-semibold">
                        🛍️ Start Shopping
                      </Button>
                      <p className="text-sm text-gray-500">
                        Build your profile for personalized recommendations
                      </p>
                    </div>
                  </div>
                  
                  {/* Coming Soon Features */}
                  <Card className="border-0 bg-gradient-to-r from-purple-50 to-pink-50">
                    <CardContent className="p-6">
                      <h4 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <span className="text-lg">🚀</span>
                        Coming Soon
                      </h4>
                      <div className="grid grid-cols-1 gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-3 p-3 bg-white/60 rounded-lg">
                          <span className="text-lg">📱</span>
                          <div>
                            <div className="font-medium text-gray-800">Order Tracking</div>
                            <div>Real-time delivery updates via SMS</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 p-3 bg-white/60 rounded-lg">
                          <span className="text-lg">📊</span>
                          <div>
                            <div className="font-medium text-gray-800">Smart Analytics</div>
                            <div>See your shopping patterns and savings trends</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 p-3 bg-white/60 rounded-lg">
                          <span className="text-lg">🎯</span>
                          <div>
                            <div className="font-medium text-gray-800">Bulk Discounts</div>
                            <div>Group buying with neighbors for better prices</div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}

              {/* REWARDS TAB - Enhanced with Available Rewards */}
              {activeTab === 'achievements' && (
                <>
                  {/* COIN BALANCE & NEXT REWARD */}
                  <Card className="border-0 shadow-lg bg-gradient-to-r from-indigo-500 to-purple-600 text-white">
                    <CardContent className="p-8 text-center">
                      <div className="mb-6">
                        <div className="text-5xl mb-3">🪙</div>
                        <h2 className="text-3xl font-bold mb-2">{savingsData.coinsEarned}</h2>
                        <p className="text-indigo-100 text-lg">Empawa Coins</p>
                      </div>
                      
                      <div className="bg-white/20 rounded-xl p-4 mb-6">
                        <p className="text-lg font-bold mb-2">Next Reward: ₵20 Mobile Money</p>
                        <div className="bg-white/20 rounded-full h-2 mb-2">
                          <div className="bg-white rounded-full h-2" style={{width: '78%'}}></div>
                        </div>
                        <p className="text-indigo-100 text-sm">44 more coins needed</p>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-white/10 rounded-lg p-3">
                          <div className="text-2xl font-bold">{savingsData.streak}</div>
                          <div className="text-indigo-100 text-xs">Day Streak</div>
                        </div>
                        <div className="bg-white/10 rounded-lg p-3">
                          <div className="text-2xl font-bold">₵{savingsData.total}</div>
                          <div className="text-indigo-100 text-xs">Total Saved</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* AVAILABLE REWARDS - Like App Store with Clear Actions */}
                  <Card className="border-0 shadow-lg">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Gift className="w-5 h-5 text-green-600" />
                        Available Rewards
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Reward 1 - Can Redeem */}
                      <div className="flex items-center justify-between p-4 bg-green-50 rounded-xl border-2 border-green-200">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center">
                            <span className="text-white text-xl">📱</span>
                          </div>
                          <div>
                            <h4 className="font-bold text-gray-900">₵10 Mobile Money</h4>
                            <p className="text-gray-600 text-sm">Direct to your MTN/Vodafone wallet</p>
                          </div>
                        </div>
                        <Button className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 text-sm font-semibold" data-testid="redeem-10">
                          Redeem 100 coins
                        </Button>
                      </div>
                      
                      {/* Reward 2 - Can Redeem */}
                      <div className="flex items-center justify-between p-4 bg-blue-50 rounded-xl border-2 border-blue-200">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center">
                            <span className="text-white text-xl">🛒</span>
                          </div>
                          <div>
                            <h4 className="font-bold text-gray-900">₵5 Shopping Voucher</h4>
                            <p className="text-gray-600 text-sm">Use at any Empawa partner store</p>
                          </div>
                        </div>
                        <Button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 text-sm font-semibold" data-testid="redeem-5">
                          Redeem 50 coins
                        </Button>
                      </div>
                      
                      {/* Reward 3 - Need More Coins */}
                      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border-2 border-gray-200 opacity-60">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-gray-400 rounded-xl flex items-center justify-center">
                            <span className="text-white text-xl">💰</span>
                          </div>
                          <div>
                            <h4 className="font-bold text-gray-900">₵20 Mobile Money</h4>
                            <p className="text-gray-600 text-sm">Need 44 more coins to unlock</p>
                          </div>
                        </div>
                        <Button disabled className="bg-gray-300 text-gray-500 px-6 py-2 text-sm font-medium" data-testid="need-more-coins">
                          Need 200 coins
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Achievements */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Award className="w-5 h-5 text-yellow-500" />
                        Achievements
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {achievements.map((achievement) => (
                          <div 
                            key={achievement.id}
                            className={`p-3 rounded-lg border-2 ${
                              achievement.unlocked 
                                ? 'bg-yellow-50 border-yellow-200' 
                                : 'bg-gray-50 border-gray-200'
                            }`}
                            data-testid={`achievement-${achievement.id}`}
                          >
                            <div className="flex items-center gap-3">
                              <div className="text-2xl">{achievement.icon}</div>
                              <div className="flex-1">
                                <h4 className="font-semibold">{achievement.title}</h4>
                                <p className="text-sm text-gray-600">{achievement.description}</p>
                                <div className="flex items-center gap-2 mt-1">
                                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                                    <div 
                                      className={`h-2 rounded-full ${
                                        achievement.unlocked ? 'bg-yellow-500' : 'bg-blue-500'
                                      }`}
                                      style={{ 
                                        width: `${Math.min(100, (achievement.progress / achievement.target) * 100)}%` 
                                      }}
                                    />
                                  </div>
                                  <span className="text-xs text-gray-500">
                                    {achievement.progress}/{achievement.target}
                                  </span>
                                </div>
                              </div>
                              {achievement.unlocked && (
                                <CheckCircle className="w-6 h-6 text-yellow-500" />
                              )}
                            </div>
                            
                            {achievement.unlocked && (
                              <Badge className="mt-2 bg-yellow-100 text-yellow-800">
                                <Gift className="w-3 h-3 mr-1" />
                                {achievement.reward}
                              </Badge>
                            )}
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}