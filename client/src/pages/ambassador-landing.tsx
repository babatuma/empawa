import { Link } from "wouter";
import { 
  Users, 
  Trophy, 
  BarChart3, 
  MapPin,
  ArrowRight,
  CheckCircle,
  Star,
  Target,
  DollarSign,
  TrendingUp,
  MessageSquare,
  Building2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";

export default function AmbassadorLanding() {
  const { user } = useAuth();

  const quickActions = [
    {
      title: "Recruit Sellers",
      description: "Find and onboard new sellers in your territory",
      icon: <Users className="w-5 h-5" />,
      href: "/ambassador-panel",
      primary: true,
      badge: "High Impact"
    },
    {
      title: "Territory Dashboard",
      description: "View your region's performance and opportunities",
      icon: <BarChart3 className="w-5 h-5" />,
      href: "/ambassador-panel",
      primary: false
    },
    {
      title: "Leaderboard",
      description: "See how you rank among other ambassadors",
      icon: <Trophy className="w-5 h-5" />,
      href: "/ambassador-panel",
      primary: false
    },
    {
      title: "Support Team",
      description: "Get help and guidance from your territory team",
      icon: <MessageSquare className="w-5 h-5" />,
      href: "/ambassador-panel",
      primary: false
    }
  ];

  const achievements = [
    { title: "Territory Builder", description: "Recruit 10+ sellers", icon: "🏗️" },
    { title: "Market Maker", description: "Generate ₵50k+ in sales", icon: "💰" },
    { title: "Community Leader", description: "Top 10 ambassador", icon: "👑" },
    { title: "Regional Champion", description: "Cover 5+ cities", icon: "🗺️" }
  ];

  const todayStats = {
    newSellers: 3,
    salesVolume: 1247.50,
    commission: 249.50,
    rank: 7
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 pb-24">
      <div className="max-w-4xl mx-auto">
        
        {/* Hero Section - Ambassador Welcome */}
        <div className="bg-gradient-to-r from-purple-500 to-blue-500 text-white p-8 text-center">
          <div className="text-4xl mb-4">🎖️ 🇬🇭</div>
          <h1 className="text-3xl font-bold mb-2">
            {user ? `Welcome back, Ambassador ${user.phone?.slice(-4) || ''}!` : 'Ambassador Territory Hub'}
          </h1>
          <p className="text-white/90 text-lg mb-4">
            {user ? 'Manage your territory and grow your network' : 'Building Ghana\'s commerce revolution, one territory at a time'}
          </p>
          
          {/* Today's Quick Stats for Logged In Ambassadors */}
          {user?.role === 'ambassador' && (
            <div className="flex items-center justify-center gap-6 text-sm text-white/80 mb-6">
              <span>👥 +{todayStats.newSellers} Sellers Today</span>
              <span>💰 ₵{todayStats.salesVolume} Sales</span>
              <span>🏆 Rank #{todayStats.rank}</span>
            </div>
          )}
          
          {!user ? (
            <div className="space-y-4">
              <p className="text-white/80">Ready to lead your community?</p>
              <Link href="/partnership">
                <Button size="lg" className="bg-white text-purple-600 hover:bg-gray-100 font-semibold px-8">
                  Apply to Become Ambassador <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
            </div>
          ) : user.role === 'ambassador' ? (
            <Link href="/ambassador-panel">
              <Button size="lg" className="bg-white text-purple-600 hover:bg-gray-100 font-semibold px-8">
                View Territory Dashboard <MapPin className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          ) : (
            <div className="space-y-4">
              <p className="text-white/80">Interested in becoming an ambassador?</p>
              <Link href="/partnership">
                <Button size="lg" className="bg-white text-purple-600 hover:bg-gray-100 font-semibold px-8">
                  Learn About Ambassador Program <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
            </div>
          )}
        </div>

        <div className="p-6 space-y-8">
          
          {/* Quick Actions for Active Ambassadors */}
          {user?.role === 'ambassador' && (
            <div>
              <h2 className="text-xl font-bold mb-4">Ambassador Command Center</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {quickActions.map((action, index) => (
                  <Link key={index} href={action.href}>
                    <Card className={`cursor-pointer transition-all hover:shadow-lg ${
                      action.primary ? 'ring-2 ring-purple-500 bg-purple-50 dark:bg-purple-900/20' : ''
                    }`}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${
                              action.primary ? 'bg-purple-500 text-white' : 'bg-gray-100 dark:bg-gray-700'
                            }`}>
                              {action.icon}
                            </div>
                          </div>
                          {action.badge && (
                            <Badge variant="secondary" className="text-xs">{action.badge}</Badge>
                          )}
                        </div>
                        <div className="font-semibold mb-1">{action.title}</div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{action.description}</p>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Today's Performance - Ambassador Only */}
          {user?.role === 'ambassador' && (
            <div>
              <h2 className="text-xl font-bold mb-4">Today's Performance</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="bg-green-50 dark:bg-green-900/20 border-green-200">
                  <CardContent className="p-4 text-center">
                    <Users className="w-6 h-6 text-green-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-green-600">+{todayStats.newSellers}</div>
                    <div className="text-sm text-green-700 dark:text-green-400">New Sellers</div>
                  </CardContent>
                </Card>
                <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200">
                  <CardContent className="p-4 text-center">
                    <DollarSign className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-blue-600">₵{todayStats.salesVolume}</div>
                    <div className="text-sm text-blue-700 dark:text-blue-400">Sales Volume</div>
                  </CardContent>
                </Card>
                <Card className="bg-purple-50 dark:bg-purple-900/20 border-purple-200">
                  <CardContent className="p-4 text-center">
                    <TrendingUp className="w-6 h-6 text-purple-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-purple-600">₵{todayStats.commission}</div>
                    <div className="text-sm text-purple-700 dark:text-purple-400">Commission Earned</div>
                  </CardContent>
                </Card>
                <Card className="bg-orange-50 dark:bg-orange-900/20 border-orange-200">
                  <CardContent className="p-4 text-center">
                    <Trophy className="w-6 h-6 text-orange-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-orange-600">#{todayStats.rank}</div>
                    <div className="text-sm text-orange-700 dark:text-orange-400">National Rank</div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* Ambassador Program Overview - For Non-Ambassadors */}
          {user?.role !== 'ambassador' && (
            <div>
              <h2 className="text-2xl font-bold mb-6 text-center">Why Become an Empawa Ambassador?</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <Card className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                        <Building2 className="w-6 h-6 text-blue-500" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg mb-2">Build Your Territory</h3>
                        <p className="text-gray-600 dark:text-gray-400">
                          Recruit and support sellers in your region, creating a thriving marketplace ecosystem with real economic impact.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                        <DollarSign className="w-6 h-6 text-green-500" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg mb-2">Earn Sustainable Income</h3>
                        <p className="text-gray-600 dark:text-gray-400">
                          Get paid for every successful seller you recruit and support. Our commission structure grows with your territory.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              <div className="text-center">
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Link href="/partnership">
                    <Button size="lg" className="bg-purple-500 hover:bg-purple-600 text-white px-8">
                      Apply for Partnership <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                  </Link>
                  <Link href="/">
                    <Button size="lg" variant="outline" className="px-8">
                      Start as Buyer First
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Achievement Gallery */}
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-bold mb-4">Achievement Levels</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {achievements.map((achievement, index) => (
                <div key={index} className="text-center p-4 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                  <div className="text-3xl mb-2">{achievement.icon}</div>
                  <div className="font-semibold text-sm mb-1">{achievement.title}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">{achievement.description}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Success Stories */}
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-bold mb-4">Ambassador Success Stories</h2>
            <div className="space-y-4">
              <div className="border-l-4 border-purple-500 pl-4">
                <p className="font-medium">"Recruited 25 sellers in my first quarter and earned ₵2,500 in commissions!"</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">- Akwasi, Ambassador, Ashanti Region</p>
              </div>
              <div className="border-l-4 border-blue-500 pl-4">
                <p className="font-medium">"My territory now generates ₵100k+ monthly sales volume"</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">- Adjoa, Senior Ambassador, Greater Accra</p>
              </div>
              <div className="border-l-4 border-green-500 pl-4">
                <p className="font-medium">"Became regional champion and now mentoring other ambassadors"</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">- Kojo, Regional Champion, Northern Region</p>
              </div>
            </div>
          </div>

          {/* Call to Action */}
          <div className="text-center bg-gradient-to-r from-purple-100 to-blue-100 dark:from-gray-800 dark:to-gray-700 rounded-lg p-8">
            <h2 className="text-2xl font-bold mb-4">Ready to Lead Your Community?</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              {user?.role === 'ambassador' ? 
                'Continue building your territory and supporting your community.' :
                'Transform your community\'s commerce while building a sustainable income stream.'
              }
            </p>
            {user?.role === 'ambassador' ? (
              <Link href="/ambassador-panel">
                <Button size="lg" className="bg-purple-500 hover:bg-purple-600 text-white px-8">
                  Manage Territory <BarChart3 className="w-5 h-5 ml-2" />
                </Button>
              </Link>
            ) : (
              <Link href="/partnership">
                <Button size="lg" className="bg-purple-500 hover:bg-purple-600 text-white px-8">
                  Apply as Ambassador <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}