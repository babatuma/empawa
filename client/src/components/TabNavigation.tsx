import { Home, MapPin, ClipboardList, MessageCircle, TrendingUp } from "lucide-react";
import { useLocation, Link } from "wouter";

interface TabNavigationProps {
  activeTab: string;
}

export function TabNavigation({ activeTab }: TabNavigationProps) {
  const tabs = [
    { id: 'home', label: 'Home', icon: Home, path: '/' },
    { id: 'markets', label: 'Markets', icon: MapPin, path: '/markets' },
    { id: 'lists', label: 'Lists', icon: ClipboardList, path: '/lists' },
    { id: 'chat', label: 'Chat', icon: MessageCircle, path: '/chat' },
    { id: 'track', label: 'Track', icon: TrendingUp, path: '/track' }
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
      {/* Safe area for mobile devices */}
      <div 
        className="w-full max-w-md mx-auto"
        style={{ 
          paddingBottom: 'env(safe-area-inset-bottom, 0px)'
        }}
      >
        <div className="flex items-center justify-around py-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            
            return (
              <Link
                key={tab.id}
                href={tab.path}
                className={`flex flex-col items-center px-3 py-2 rounded-lg transition-colors ${
                  isActive
                    ? 'text-blue-600 bg-blue-50'
                    : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'
                }`}
                data-testid={`tab-${tab.id}`}
              >
                <Icon 
                  className={`w-6 h-6 mb-1 ${
                    isActive ? 'text-blue-600' : 'text-gray-600'
                  }`} 
                />
                <span 
                  className={`text-xs font-medium ${
                    isActive ? 'text-blue-600' : 'text-gray-600'
                  }`}
                >
                  {tab.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}