import { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { 
  Home, Settings, Users, Activity, DollarSign, MessageCircle, 
  Shield, Lock, Truck, Command, Search, Bell, User, LogOut, 
  ChevronDown, ToggleLeft, ToggleRight, Zap, HelpCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useFeatureFlag } from '@/lib/feature-flags';
import { 
  getNavigationForRole, getQuickActions, searchTasks, 
  type AdminRole, type AdminViewMode, type AdminTask, type AdminSection 
} from '@/lib/admin-navigation';

interface AdminShellProps {
  children: React.ReactNode;
  currentRole?: AdminRole;
  onRoleChange?: (role: AdminRole) => void;
}

const ICON_MAP: Record<string, React.ComponentType<any>> = {
  Home, Settings, Users, Activity, DollarSign, MessageCircle,
  Shield, Lock, Truck, Command, Search, Bell, User, LogOut,
  ChevronDown, ToggleLeft, ToggleRight, Zap, HelpCircle
};

export function AdminShell({ children, currentRole = 'owner', onRoleChange }: AdminShellProps) {
  const isSimpleAdminEnabled = useFeatureFlag('FF_SIMPLE_ADMIN_UI');
  const [location, setLocation] = useLocation();
  
  // Comprehensive admin path normalizer - prevents ALL double admin paths
  const normalizeAdminPath = (p: string) => {
    const cleaned = p.trim() || '/';
    const stripped = cleaned.replace(/^\/?admin\/?/, '/');
    const ensured = stripped.startsWith('/') ? stripped : `/${stripped}`;
    return `/admin${ensured === '/' ? '' : ensured}`;
  };

  // Centralized navigation helper using safe normalizer  
  const navTo = (path: string) => {
    setLocation(normalizeAdminPath(path));
  };
  
  // View state management
  const [viewMode, setViewMode] = useState<AdminViewMode>(() => {
    const saved = localStorage.getItem('admin_view_mode');
    return (saved as AdminViewMode) || 'simple';
  });
  
  const [activeSection, setActiveSection] = useState('home');
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Navigation data
  const navigation = getNavigationForRole(currentRole);
  const quickActions = getQuickActions(currentRole);
  
  // Persist view mode preference
  useEffect(() => {
    localStorage.setItem('admin_view_mode', viewMode);
  }, [viewMode]);
  
  // Command palette keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setShowCommandPalette(true);
      }
      if (e.key === 'Escape') {
        setShowCommandPalette(false);
        setSearchQuery('');
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);
  
  // Search results for command palette
  const searchResults = searchQuery ? searchTasks(searchQuery, currentRole) : quickActions;
  
  // If simple admin UI is disabled, show legacy interface
  if (!isSimpleAdminEnabled) {
    return <>{children}</>;
  }
  
  const handleTaskClick = (task: AdminTask) => {
    navTo(task.path);
    setShowCommandPalette(false);
    setSearchQuery('');
  };
  
  const getRoleDisplayName = (role: AdminRole) => {
    const names = {
      owner: 'Administrator',
      ops: 'Operations Manager',
      compliance: 'Compliance Manager', 
      finance: 'Finance Manager',
      messaging: 'Communications Manager'
    };
    return names[role];
  };
  
  const getIconComponent = (iconName: string) => {
    const IconComponent = ICON_MAP[iconName] || Settings;
    return IconComponent;
  };
  
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex">
      {/* Sidebar */}
      <div className="w-72 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">
              Empawa Admin
            </h1>
            <Badge variant="outline" className="text-xs">
              {viewMode === 'simple' ? 'Simplified' : 'Advanced'}
            </Badge>
          </div>
          
          {/* Role Selector */}
          <div className="space-y-2">
            <label className="text-sm text-gray-600 dark:text-gray-400">
              Admin Role
            </label>
            <Select value={currentRole} onValueChange={(role) => onRoleChange?.(role as AdminRole)}>
              <SelectTrigger data-testid="select-admin-role">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="owner">Administrator</SelectItem>
                <SelectItem value="ops">Operations Manager</SelectItem>
                <SelectItem value="compliance">Compliance Manager</SelectItem>
                <SelectItem value="finance">Finance Manager</SelectItem>
                <SelectItem value="messaging">Communications Manager</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          {/* View Mode Toggle */}
          <div className="flex items-center justify-between mt-4">
            <span className="text-sm text-gray-600 dark:text-gray-400">
              View Mode
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setViewMode(viewMode === 'simple' ? 'advanced' : 'simple')}
              className="flex items-center gap-2"
              data-testid="button-toggle-view-mode"
            >
              {viewMode === 'simple' ? <ToggleLeft className="w-4 h-4" /> : <ToggleRight className="w-4 h-4" />}
              {viewMode === 'simple' ? 'Simple' : 'Advanced'}
            </Button>
          </div>
        </div>
        
        {/* Command Palette Trigger */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <Button
            variant="outline"
            className="w-full justify-start text-left"
            onClick={() => setShowCommandPalette(true)}
            data-testid="button-command-palette"
          >
            <Search className="w-4 h-4 mr-2" />
            Search commands...
            <kbd className="ml-auto text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">⌘K</kbd>
          </Button>
        </div>
        
        {/* Navigation Sections */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {navigation.sections.map((section) => (
            <div key={section.id} className="space-y-2">
              <div className="flex items-center gap-2 mb-3">
                {(() => {
                  const IconComponent = getIconComponent(section.icon);
                  return <IconComponent className="w-4 h-4 text-gray-600 dark:text-gray-400" />;
                })()}
                <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                  {section.title}
                </h3>
              </div>
              
              {/* Section Tasks */}
              <div className="space-y-1">
                {section.tasks.slice(0, viewMode === 'simple' ? 3 : section.tasks.length).map((task) => (
                  <Button
                    key={task.id}
                    variant={location === `/admin${task.path}` ? "secondary" : "ghost"}
                    size="sm" 
                    className="w-full justify-start"
                    onClick={() => navTo(task.path)}
                    data-testid={`link-${task.id}`}
                  >
                    {(() => {
                      const IconComponent = getIconComponent(task.icon);
                      return <IconComponent className="w-4 h-4 mr-2" />;
                    })()}
                    {task.title}
                    {task.priority === 'high' && (
                      <Badge variant="destructive" className="ml-auto text-xs">
                        Priority
                      </Badge>
                    )}
                  </Button>
                ))}
                
                {/* Show Advanced Link */}
                {viewMode === 'simple' && section.advancedPath && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => navTo(section.advancedPath!)}
                    className="w-full justify-start text-blue-600 dark:text-blue-400"
                    data-testid={`link-advanced-${section.id}`}
                  >
                    <Settings className="w-4 h-4 mr-2" />
                    Show All {section.title}
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
        
        {/* Footer */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          <div className="text-xs text-gray-500 dark:text-gray-400">
            {getRoleDisplayName(currentRole)} • {viewMode === 'simple' ? 'Simplified View' : 'Advanced View'}
          </div>
        </div>
      </div>
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Bar */}
        <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                {navigation.sections.find(s => location.startsWith(`/${s.id}`))?.title || 'Dashboard'}
              </h2>
            </div>
            
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="sm" data-testid="button-notifications">
                <Bell className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm" data-testid="button-profile">
                <User className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
        
        {/* Page Content */}
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </div>
      
      {/* Command Palette */}
      <Dialog open={showCommandPalette} onOpenChange={setShowCommandPalette}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Command className="w-5 h-5" />
              Command Palette
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <Input
              placeholder="Search for commands, tasks, or sections..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full"
              data-testid="input-command-search"
              autoFocus
            />
            
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {searchResults.length > 0 ? (
                searchResults.map((task) => (
                  <Card key={task.id} className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800" onClick={() => handleTaskClick(task)}>
                    <CardContent className="p-3">
                      <div className="flex items-center gap-3">
                        {(() => {
                          const IconComponent = getIconComponent(task.icon);
                          return <IconComponent className="w-4 h-4 text-gray-600 dark:text-gray-400" />;
                        })()}
                        <div className="flex-1">
                          <div className="font-medium text-sm">{task.title}</div>
                          <div className="text-xs text-gray-600 dark:text-gray-400">{task.description}</div>
                        </div>
                        {task.priority === 'high' && (
                          <Badge variant="destructive" className="text-xs">Priority</Badge>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  No commands found
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}