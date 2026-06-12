import { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { 
  Settings, 
  Users, 
  Shield, 
  Workflow, 
  ShoppingCart, 
  CreditCard, 
  MessageSquare, 
  BarChart3, 
  Truck, 
  Globe, 
  Headphones, 
  Smartphone, 
  Search,
  Command,
  Bell,
  ChevronDown,
  Home,
  Building,
  Crown,
  Menu,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface SuperAdminLayoutProps {
  children: React.ReactNode;
}

const adminSections = [
  {
    id: 'overview',
    title: 'Overview',
    icon: Home,
    path: '/admin',
    description: 'System overview and key metrics'
  },
  {
    id: 'foundation',
    title: 'Foundation & Governance',
    icon: Settings,
    path: '/admin/health',
    description: 'Tenant config, smart coordination, operations governance'
  },
  {
    id: 'marketplace',
    title: 'Seller Management', 
    icon: ShoppingCart,
    path: '/admin/sellers',
    description: 'Seller registry, KYC, marketplace operations'
  },
  {
    id: 'customers',
    title: 'Customer Management',
    icon: Users,
    path: '/admin/customers',
    description: 'Customer support, multi-channel operations'
  },
  {
    id: 'financial',
    title: 'Financial Services',
    icon: CreditCard,
    path: '/admin/subscriptions',
    description: 'Payments, settlements, credit scoring'
  },
  {
    id: 'messaging',
    title: 'Messaging & Communications',
    icon: MessageSquare,
    path: '/admin/notifications',
    description: 'SMS, WhatsApp, voice, channels'
  },
  {
    id: 'intelligence',
    title: 'Intelligence & Analytics',
    icon: BarChart3,
    path: '/admin/analytics',
    description: 'Data insights, reporting, price intelligence'
  },
  {
    id: 'enterprise',
    title: 'API & Integrations',
    icon: Globe,
    path: '/admin/api',
    description: 'API management, coverage validation, integrations'
  },
  {
    id: 'security',
    title: 'Security & Compliance',
    icon: Shield,
    path: '/admin/security',
    description: 'Security audit, compliance, regulatory monitoring'
  },
  {
    id: 'settings',
    title: 'System Settings',
    icon: Settings,
    path: '/admin/settings',
    description: 'Configuration, feature flags, system setup'
  }
];

export default function SuperAdminLayout({ children }: SuperAdminLayoutProps) {
  const [location] = useLocation();
  const [selectedScope, setSelectedScope] = useState<'global' | 'tenant'>('global');
  const [selectedTenant, setSelectedTenant] = useState('default_tenant');
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // Fetch available tenants - only after admin authentication
  const { data: tenants = [] } = useQuery({
    queryKey: ['/api/admin/tenants'],
    enabled: true // Auth is already handled by AdminRoute wrapper
  });

  // Keyboard shortcut for command palette
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowCommandPalette(true);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const filteredSections = searchQuery
    ? adminSections.filter(section =>
        section.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        section.description.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : adminSections;

  const currentSection = adminSections.find(section => 
    location === section.path || location.startsWith(section.path + '/')
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Top Bar */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Left side - Mobile Menu + Title and Scope */}
            <div className="flex items-center space-x-2 sm:space-x-4">
              {/* Mobile menu button */}
              <Button
                variant="ghost"
                size="sm"
                className="md:hidden p-2"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                data-testid="button-mobile-menu"
              >
                {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </Button>
              
              <div className="flex items-center space-x-2">
                <Crown className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-500" />
                <h1 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">
                  <span className="hidden sm:inline">Empawa Super Admin</span>
                  <span className="sm:hidden">Admin</span>
                </h1>
                <Badge variant="outline" className="hidden sm:inline bg-yellow-50 text-yellow-700 border-yellow-200">
                  Owner
                </Badge>
              </div>
              
              <div className="hidden lg:flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                <span>Scope:</span>
                <Select value={selectedScope} onValueChange={(value: any) => setSelectedScope(value)}>
                  <SelectTrigger className="w-32 h-8">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="global">
                      <div className="flex items-center space-x-2">
                        <Globe className="w-4 h-4" />
                        <span>Global</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="tenant">
                      <div className="flex items-center space-x-2">
                        <Building className="w-4 h-4" />
                        <span>Tenant</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
                
                {selectedScope === 'tenant' && (
                  <Select value={selectedTenant} onValueChange={setSelectedTenant}>
                    <SelectTrigger className="w-48 h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="default_tenant">Default Tenant</SelectItem>
                      <SelectItem value="bog-001">Bank of Ghana</SelectItem>
                      <SelectItem value="gcb-001">GCB Bank</SelectItem>
                      <SelectItem value="unilever-gh-001">Unilever Ghana</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </div>
            </div>

            {/* Right side - Search and Actions */}
            <div className="flex items-center space-x-2 sm:space-x-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowCommandPalette(true)}
                className="flex items-center space-x-2"
              >
                <Search className="w-4 h-4" />
                <span className="hidden sm:inline">Quick Search</span>
                <kbd className="hidden lg:inline px-1.5 py-0.5 text-xs bg-gray-100 dark:bg-gray-700 rounded">
                  ⌘K
                </kbd>
              </Button>
              
              <Button variant="outline" size="sm">
                <Bell className="w-4 h-4" />
                <Badge className="ml-1 px-1 py-0 text-xs">3</Badge>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex relative">
        {/* Mobile overlay */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
        
        {/* Sidebar */}
        <nav className={`
          fixed md:static inset-y-0 left-0 z-50 md:z-auto
          w-72 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 
          min-h-[calc(100vh-73px)] sticky top-[73px]
          transform transition-transform duration-200 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}>
          <div className="p-4">
            {/* Mobile scope selector */}
            <div className="md:hidden mb-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div className="text-xs text-gray-600 dark:text-gray-400 mb-2">Scope:</div>
              <Select value={selectedScope} onValueChange={(value: any) => setSelectedScope(value)}>
                <SelectTrigger className="w-full h-8">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="global">
                    <div className="flex items-center space-x-2">
                      <Globe className="w-4 h-4" />
                      <span>Global</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="tenant">
                    <div className="flex items-center space-x-2">
                      <Building className="w-4 h-4" />
                      <span>Tenant</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
              
              {selectedScope === 'tenant' && (
                <Select value={selectedTenant} onValueChange={setSelectedTenant}>
                  <SelectTrigger className="w-full h-8 mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="default_tenant">Default Tenant</SelectItem>
                    <SelectItem value="bog-001">Bank of Ghana</SelectItem>
                    <SelectItem value="gcb-001">GCB Bank</SelectItem>
                    <SelectItem value="unilever-gh-001">Unilever Ghana</SelectItem>
                  </SelectContent>
                </Select>
              )}
            </div>
            
            <div className="space-y-2">
              {adminSections.map((section) => {
                const Icon = section.icon;
                const isActive = location === section.path || location.startsWith(section.path + '/');
                
                return (
                  <Link
                    key={section.id}
                    href={section.path}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center space-x-3 px-3 py-3 md:py-2 rounded-lg text-sm font-medium transition-colors touch-manipulation ${
                      isActive
                        ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border-l-4 border-blue-500'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 active:bg-gray-100 dark:active:bg-gray-600'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <div className="flex-1">
                      <div className="font-medium">{section.title}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        {section.description}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 md:ml-0">
          {/* Breadcrumb */}
          {currentSection && location !== '/admin' && (
            <div className="mb-6 flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
              <Link href="/admin" className="hover:text-gray-900 dark:hover:text-white">
                Admin
              </Link>
              <span>/</span>
              <span className="font-medium text-gray-900 dark:text-white">
                {currentSection.title}
              </span>
              {selectedScope === 'tenant' && (
                <>
                  <span>/</span>
                  <span className="text-blue-600 dark:text-blue-400">{selectedTenant}</span>
                </>
              )}
            </div>
          )}
          
          {children}
        </main>
      </div>

      {/* Command Palette */}
      <Dialog open={showCommandPalette} onOpenChange={setShowCommandPalette}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <Command className="w-4 h-4" />
              <span>Quick Navigation</span>
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <Input
              placeholder="Search admin sections, entities, or actions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full"
              autoFocus
            />
            
            <div className="max-h-96 overflow-y-auto space-y-1">
              {filteredSections.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No results found for "{searchQuery}"
                </div>
              ) : (
                filteredSections.map((section) => {
                  const Icon = section.icon;
                  
                  return (
                    <Link
                      key={section.id}
                      href={section.path}
                      onClick={() => {
                        setShowCommandPalette(false);
                        setSearchQuery('');
                      }}
                      className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    >
                      <Icon className="w-4 h-4 text-gray-500" />
                      <div className="flex-1">
                        <div className="font-medium text-gray-900 dark:text-white">
                          {section.title}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          {section.description}
                        </div>
                      </div>
                    </Link>
                  );
                })
              )}
            </div>
          </div>
          
          <div className="text-xs text-gray-500 dark:text-gray-400 pt-2 border-t">
            Use ⌘K to open this palette anytime
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}