import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Progress } from '@/components/ui/progress';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useToast } from '@/hooks/use-toast';
// Import shared schemas from shared directory
import { 
  insertSupportTicketSchema, 
  SupportTicket,
  insertKnowledgeBaseArticleSchema,
  KnowledgeBaseArticle,
  disputeStatusEnum,
  disputeTypeEnum
} from '@shared/schema';
import { 
  Headphones as HeadphonesIcon, 
  Ticket as TicketIcon, 
  AlertTriangle as AlertTriangleIcon, 
  Users as UsersIcon, 
  BookOpen as BookOpenIcon, 
  BarChart3 as BarChart3Icon,
  Clock as ClockIcon,
  MessageSquare as MessageSquareIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Star as StarIcon,
  CheckCircle as CheckCircleIcon,
  XCircle as XCircleIcon,
  AlertCircle as AlertCircleIcon,
  User as UserIcon,
  Search as SearchIcon,
  Filter as FilterIcon,
  ArrowUp as ArrowUpIcon,
  ArrowDown as ArrowDownIcon,
  RefreshCcw as RefreshCcwIcon,
  Send as SendIcon,
  Phone as PhoneIcon,
  Mail as MailIcon,
  MessageCircle as MessageCircleIcon,
  Globe as GlobeIcon,
  Activity as ActivityIcon,
  Calendar as CalendarIcon,
  Eye as EyeIcon,
  Edit as EditIcon,
  MoreHorizontal as MoreHorizontalIcon,
  Plus as PlusIcon,
  ArrowRight as ArrowRightIcon,
  CheckCircle,
  Clock,
  MessageCircle,
  HelpCircle,
  Phone,
  User,
  MessageSquare,
  Star,
  TrendingUp,
  Eye
} from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

// =============================================
// SUPPORT MANAGEMENT ADMIN INTERFACE
// Comprehensive customer support, dispute resolution, and quality assurance
// =============================================

// Using shared schemas from @shared/schema.ts for consistency
const ticketUpdateSchema = insertSupportTicketSchema.pick({
  status: true,
  priority: true,
  assignedAgentId: true,
  escalationReason: true,
  resolutionNotes: true
}).extend({
  assignedTeamId: z.number().optional()
});

type TicketUpdate = z.infer<typeof ticketUpdateSchema>;
type KnowledgeBaseArticleType = KnowledgeBaseArticle;

export default function SupportManagementAdmin() {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [ticketFilters, setTicketFilters] = useState({
    status: '',
    priority: '',
    category: '',
    assignedTo: '',
    language: '',
    search: '',
    dateFrom: '',
    dateTo: '',
    escalated: false,
    overdue: false,
    unassigned: false
  });
  const [realTimeEnabled, setRealTimeEnabled] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Sample data for tickets - renamed to avoid conflict with useQuery
  const sampleTickets = [
    {
      id: 1,
      title: 'Cannot complete mobile money payment',
      customerName: 'Kwame Asante',
      customerPhone: '+233241234567',
      category: 'payment',
      priority: 'high',
      status: 'open',
      assignedTo: 'Sarah Admin',
      responseTime: 1.5,
      createdAt: '2024-09-14T08:30:00Z'
    },
    {
      id: 2,
      title: 'Product listing not appearing in search',
      customerName: 'Akosua Mensah',
      customerPhone: '+233242345678',
      category: 'technical',
      priority: 'medium',
      status: 'in_progress',
      assignedTo: 'John Support',
      responseTime: 3.2,
      createdAt: '2024-09-14T07:15:00Z'
    },
    {
      id: 3,
      title: 'Account verification pending',
      customerName: 'Yaw Boateng',
      customerPhone: '+233243456789',
      category: 'account',
      priority: 'low',
      status: 'waiting_customer',
      assignedTo: 'Grace Agent',
      responseTime: 5.1,
      createdAt: '2024-09-14T06:00:00Z'
    }
  ];

  // Sample data for knowledge base - renamed to avoid conflict with useQuery
  const sampleKnowledgeBase = [
    {
      id: 1,
      title: 'How to complete mobile money payment',
      category: 'payments',
      views: 1250,
      helpful: 1080,
      author: 'Sarah Admin',
      lastUpdated: '2024-09-10T10:00:00Z',
      tags: ['momo', 'payment', 'tutorial']
    },
    {
      id: 2,
      title: 'Setting up seller account',
      category: 'account',
      views: 890,
      helpful: 750,
      author: 'John Support',
      lastUpdated: '2024-09-12T14:30:00Z',
      tags: ['seller', 'setup', 'guide']
    },
    {
      id: 3,
      title: 'Understanding credit scores',
      category: 'credit',
      views: 2100,
      helpful: 1900,
      author: 'Grace Agent',
      lastUpdated: '2024-09-11T09:15:00Z',
      tags: ['credit', 'scoring', 'education']
    }
  ];

  // =============================================
  // REAL-TIME DATA FETCHING
  // =============================================

  // Real-time support metrics
  const { data: metrics, refetch: refetchMetrics } = useQuery({
    queryKey: ['/api/admin/support/metrics'],
    refetchInterval: realTimeEnabled ? 30000 : false // 30 seconds
  });

  // Support tickets with filters
  const { data: ticketsData, isLoading: ticketsLoading, refetch: refetchTickets } = useQuery({
    queryKey: ['/api/admin/support/tickets', ticketFilters],
    queryFn: async () => {
      const params = new URLSearchParams();
      Object.entries(ticketFilters).forEach(([key, value]) => {
        if (value && value !== '') {
          params.append(key, value.toString());
        }
      });
      const response = await fetch(`/api/admin/support/tickets?${params}`);
      return response.json();
    }
  });

  // Support agents - renamed to avoid potential conflicts
  const { data: agentsData, isLoading: agentsLoading } = useQuery({
    queryKey: ['/api/admin/support/agents']
  });

  // Support analytics overview
  const { data: analyticsOverview } = useQuery({
    queryKey: ['/api/admin/support/analytics/overview', { period: '30d' }],
    queryFn: async () => {
      const response = await fetch('/api/admin/support/analytics/overview?period=30d');
      return response.json();
    }
  });

  // Customer satisfaction data
  const { data: satisfactionData } = useQuery({
    queryKey: ['/api/admin/support/analytics/satisfaction', { period: '30d' }],
    queryFn: async () => {
      const response = await fetch('/api/admin/support/analytics/satisfaction?period=30d');
      return response.json();
    }
  });

  // Support disputes
  const { data: disputesData, isLoading: disputesLoading } = useQuery({
    queryKey: ['/api/admin/support/disputes']
  });

  // Knowledge base articles - renamed to avoid conflict
  const { data: knowledgeBaseData, isLoading: kbLoading } = useQuery({
    queryKey: ['/api/admin/support/knowledge-base']
  });

  // Chat sessions - renamed to avoid potential conflicts
  const { data: chatSessionsData } = useQuery({
    queryKey: ['/api/admin/support/chat-sessions']
  });

  // =============================================
  // MUTATIONS FOR DATA UPDATES
  // =============================================

  const updateTicketMutation = useMutation({
    mutationFn: async (data: { id: number; update: TicketUpdate }) => {
      return apiRequest(`/api/admin/support/tickets/${data.id}`, {
        method: 'PATCH',
        body: JSON.stringify(data.update)
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/support/tickets'] });
      toast({ title: 'Success', description: 'Ticket updated successfully' });
    }
  });

  const assignTicketMutation = useMutation({
    mutationFn: async (data: { id: number; assignedAgentId: number; assignedTeamId?: number }) => {
      return apiRequest(`/api/admin/support/tickets/${data.id}/assign`, {
        method: 'POST',
        body: JSON.stringify(data)
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/support/tickets'] });
      toast({ title: 'Success', description: 'Ticket assigned successfully' });
    }
  });

  const escalateTicketMutation = useMutation({
    mutationFn: async (data: { id: number; escalationReason: string; escalatedToAgentId: number }) => {
      return apiRequest(`/api/admin/support/tickets/${data.id}/escalate`, {
        method: 'POST',
        body: JSON.stringify(data)
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/support/tickets'] });
      toast({ title: 'Success', description: 'Ticket escalated successfully' });
    }
  });

  // Auto-refresh every 30 seconds when real-time is enabled
  useEffect(() => {
    if (realTimeEnabled) {
      const interval = setInterval(() => {
        refetchMetrics();
        refetchTickets();
      }, 30000);
      return () => clearInterval(interval);
    }
  }, [realTimeEnabled, refetchMetrics, refetchTickets]);

  // =============================================
  // UTILITY FUNCTIONS
  // =============================================

  const getPriorityColor = (priority: string) => {
    const colors = {
      critical: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
      high: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
      medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
      low: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
    };
    return colors[priority as keyof typeof colors] || colors.medium;
  };

  const getStatusColor = (status: string) => {
    const colors = {
      open: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
      in_progress: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
      resolved: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
      escalated: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
      closed: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300'
    };
    return colors[status as keyof typeof colors] || colors.open;
  };

  const formatLanguage = (lang: string) => {
    const languages = {
      en: 'English',
      tw: 'Twi',
      ga: 'Ga',
      ee: 'Ewe',
      ha: 'Hausa',
      ak: 'Akan',
      dag: 'Dagbani',
      gur: 'Gurene'
    };
    return languages[lang as keyof typeof languages] || lang;
  };

  // =============================================
  // OVERVIEW TAB
  // =============================================

  const OverviewTab = () => (
    <div className="space-y-6" data-testid="overview-tab">
      {/* Real-time Controls */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Support Dashboard</h2>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Switch
              id="real-time"
              checked={realTimeEnabled}
              onCheckedChange={setRealTimeEnabled}
              data-testid="switch-realtime"
            />
            <Label htmlFor="real-time" className="text-sm">Real-time updates</Label>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => { refetchMetrics(); refetchTickets(); }}
            data-testid="button-refresh"
          >
            <RefreshCcwIcon className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Real-time Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card data-testid="card-active-tickets">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Tickets</CardTitle>
            <TicketIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics?.activeTickets || 0}</div>
            <p className="text-xs text-muted-foreground">
              {metrics?.todayTickets || 0} created today
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-online-agents">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Online Agents</CardTitle>
            <UsersIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics?.onlineAgents || 0}</div>
            <p className="text-xs text-muted-foreground">
              Avg wait: {metrics?.avgWaitTime || 0}min
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-urgent-tickets">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Urgent Tickets</CardTitle>
            <AlertTriangleIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{metrics?.urgentTickets || 0}</div>
            <p className="text-xs text-muted-foreground">
              Requires immediate attention
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-active-chats">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Chats</CardTitle>
            <MessageSquareIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics?.activeChatSessions || 0}</div>
            <p className="text-xs text-muted-foreground">
              Live chat sessions
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Performance Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-performance-overview">
          <CardHeader>
            <CardTitle>Performance Overview (30 days)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Total Tickets</span>
              <span className="text-2xl font-bold">{analyticsOverview?.totalTickets || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Resolved Tickets</span>
              <span className="text-2xl font-bold text-green-600">{analyticsOverview?.resolvedTickets || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Avg Response Time</span>
              <span className="text-2xl font-bold">{analyticsOverview?.avgResponseTime || 0}min</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Customer Satisfaction</span>
              <div className="flex items-center space-x-1">
                <StarIcon className="h-4 w-4 text-yellow-500 fill-current" />
                <span className="text-2xl font-bold">{analyticsOverview?.customerSatisfaction || 0}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-ticket-distribution">
          <CardHeader>
            <CardTitle>Ticket Distribution</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Critical</span>
                <span>{analyticsOverview?.ticketsByPriority?.critical || 0}</span>
              </div>
              <Progress value={(analyticsOverview?.ticketsByPriority?.critical || 0) / Math.max(analyticsOverview?.totalTickets || 1, 1) * 100} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>High</span>
                <span>{analyticsOverview?.ticketsByPriority?.high || 0}</span>
              </div>
              <Progress value={(analyticsOverview?.ticketsByPriority?.high || 0) / Math.max(analyticsOverview?.totalTickets || 1, 1) * 100} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Medium</span>
                <span>{analyticsOverview?.ticketsByPriority?.medium || 0}</span>
              </div>
              <Progress value={(analyticsOverview?.ticketsByPriority?.medium || 0) / Math.max(analyticsOverview?.totalTickets || 1, 1) * 100} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Low</span>
                <span>{analyticsOverview?.ticketsByPriority?.low || 0}</span>
              </div>
              <Progress value={(analyticsOverview?.ticketsByPriority?.low || 0) / Math.max(analyticsOverview?.totalTickets || 1, 1) * 100} className="h-2" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-recent-tickets">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Tickets</CardTitle>
            <Button variant="outline" size="sm" asChild data-testid="button-view-all-tickets">
              <a href="#" onClick={() => setActiveTab('tickets')}>
                View All
                <ArrowRightIcon className="h-4 w-4 ml-2" />
              </a>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {ticketsData?.tickets?.slice(0, 5).map((ticket: any) => (
                <div key={ticket.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                      #{ticket.ticketNumber}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                      {ticket.subject}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge className={getPriorityColor(ticket.priority)}>{ticket.priority}</Badge>
                    <Badge className={getStatusColor(ticket.status)}>{ticket.status}</Badge>
                  </div>
                </div>
              )) || []}
              {(!ticketsData?.tickets || ticketsData.tickets.length === 0) && (
                <p className="text-center text-gray-500 dark:text-gray-400 py-4">No recent tickets</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-quick-actions">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button className="w-full justify-start" variant="outline" data-testid="button-create-ticket">
              <PlusIcon className="h-4 w-4 mr-2" />
              Create New Ticket
            </Button>
            <Button className="w-full justify-start" variant="outline" data-testid="button-view-unassigned">
              <UserIcon className="h-4 w-4 mr-2" />
              View Unassigned Tickets
            </Button>
            <Button className="w-full justify-start" variant="outline" data-testid="button-escalated-tickets">
              <AlertTriangleIcon className="h-4 w-4 mr-2" />
              Escalated Tickets
            </Button>
            <Button className="w-full justify-start" variant="outline" data-testid="button-knowledge-base">
              <BookOpenIcon className="h-4 w-4 mr-2" />
              Manage Knowledge Base
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  // Mutations
  const updateTicketStatus = useMutation({
    mutationFn: async ({ ticketId, status }: { ticketId: number; status: string }) => {
      return apiRequest(`/api/admin/support/tickets/${ticketId}/status`, {
        method: 'PATCH',
        body: { status }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/support/tickets'] });
      toast({ title: 'Ticket status updated successfully' });
    },
    onError: () => {
      toast({ title: 'Failed to update ticket status', variant: 'destructive' });
    }
  });

  // Assign ticket mutation
  const assignTicket = useMutation({
    mutationFn: async ({ ticketId, assignedTo }: { ticketId: number; assignedTo: string }) => {
      return apiRequest(`/api/admin/support/tickets/${ticketId}/assign`, {
        method: 'PATCH',
        body: { assignedTo }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/support/tickets'] });
      toast({ title: 'Ticket assigned successfully' });
    },
    onError: () => {
      toast({ title: 'Failed to assign ticket', variant: 'destructive' });
    }
  });

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'resolved':
      case 'closed':
        return 'default';
      case 'in_progress':
        return 'secondary';
      case 'waiting_customer':
        return 'outline';
      case 'open':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const getPriorityBadgeVariant = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'destructive';
      case 'high':
        return 'default';
      case 'medium':
        return 'secondary';
      case 'low':
        return 'outline';
      default:
        return 'outline';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'resolved':
      case 'closed':
        return <CheckCircle className="w-3 h-3" />;
      case 'in_progress':
        return <Clock className="w-3 h-3" />;
      case 'waiting_customer':
        return <MessageCircle className="w-3 h-3" />;
      case 'open':
        return <AlertTriangleIcon className="w-3 h-3" />;
      default:
        return null;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'technical':
        return <HelpCircle className="w-4 h-4" />;
      case 'payment':
        return <Phone className="w-4 h-4" />;
      case 'account':
        return <User className="w-4 h-4" />;
      default:
        return <MessageSquare className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Support Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage customer support tickets and knowledge base for Ghana users
          </p>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm" data-testid="button-analytics">
            <TrendingUp className="w-4 h-4 mr-2" />
            Analytics
          </Button>
          <Button size="sm" data-testid="button-new-ticket">
            <MessageSquare className="w-4 h-4 mr-2" />
            New Ticket
          </Button>
        </div>
      </div>

      {/* Support Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertTriangleIcon className="w-4 h-4 text-red-500" />
              <div className="flex-1">
                <div className="text-xs text-gray-500 dark:text-gray-400">Open Tickets</div>
                <div className="text-xl font-bold">{(metrics as any)?.openTickets || tickets.filter(t => t.status === 'open').length}</div>
                <div className="text-xs text-red-600">Need attention</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-blue-500" />
              <div className="flex-1">
                <div className="text-xs text-gray-500 dark:text-gray-400">Avg Response Time</div>
                <div className="text-xl font-bold">{(metrics as any)?.avgResponseTime || '2.4'}h</div>
                <div className="text-xs text-blue-600">Within SLA</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <div className="flex-1">
                <div className="text-xs text-gray-500 dark:text-gray-400">Resolution Rate</div>
                <div className="text-xl font-bold">{(metrics as any)?.resolutionRate || '94.2'}%</div>
                <div className="text-xs text-green-600">Excellent</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Star className="w-4 h-4 text-yellow-500" />
              <div className="flex-1">
                <div className="text-xs text-gray-500 dark:text-gray-400">Customer Satisfaction</div>
                <div className="text-xl font-bold">{(metrics as any)?.satisfaction || '4.6'}/5</div>
                <div className="text-xs text-yellow-600">Very satisfied</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview" data-testid="tab-overview">
            Overview
          </TabsTrigger>
          <TabsTrigger value="tickets" data-testid="tab-tickets">
            Tickets ({tickets.length})
          </TabsTrigger>
          <TabsTrigger value="disputes" data-testid="tab-disputes">
            Disputes (2)
          </TabsTrigger>
          <TabsTrigger value="agents" data-testid="tab-agents">
            Agents (5)
          </TabsTrigger>
          <TabsTrigger value="knowledge" data-testid="tab-knowledge">
            Knowledge Base ({knowledgeBase.length})
          </TabsTrigger>
          <TabsTrigger value="analytics" data-testid="tab-analytics">
            Analytics
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <OverviewTab />
        </TabsContent>

        {/* Support Tickets Tab */}
        <TabsContent value="tickets" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Support Tickets</CardTitle>
                  <CardDescription>Manage customer support requests and issues</CardDescription>
                </div>
                <div className="flex items-center space-x-2">
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-40" data-testid="select-status-filter">
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all" data-testid="option-status-all">All Status</SelectItem>
                      <SelectItem value="open" data-testid="option-status-open">Open</SelectItem>
                      <SelectItem value="in_progress" data-testid="option-status-progress">In Progress</SelectItem>
                      <SelectItem value="waiting_customer" data-testid="option-status-waiting">Waiting Customer</SelectItem>
                      <SelectItem value="resolved" data-testid="option-status-resolved">Resolved</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                    <SelectTrigger className="w-40" data-testid="select-priority-filter">
                      <SelectValue placeholder="Filter by priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all" data-testid="option-priority-all">All Priority</SelectItem>
                      <SelectItem value="urgent" data-testid="option-priority-urgent">Urgent</SelectItem>
                      <SelectItem value="high" data-testid="option-priority-high">High</SelectItem>
                      <SelectItem value="medium" data-testid="option-priority-medium">Medium</SelectItem>
                      <SelectItem value="low" data-testid="option-priority-low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Ticket</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Assigned To</TableHead>
                    <TableHead>Response Time</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ticketsLoading ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-8">
                        Loading tickets...
                      </TableCell>
                    </TableRow>
                  ) : tickets.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-8">
                        No support tickets found
                      </TableCell>
                    </TableRow>
                  ) : (
                    tickets
                      .filter(ticket => 
                        (statusFilter === 'all' || ticket.status === statusFilter) &&
                        (priorityFilter === 'all' || ticket.priority === priorityFilter)
                      )
                      .map((ticket) => (
                        <TableRow key={ticket.id} data-testid={`row-ticket-${ticket.id}`}>
                          <TableCell>
                            <div>
                              <div className="font-medium">#{ticket.id}</div>
                              <div className="text-sm text-gray-500 max-w-xs truncate">
                                {ticket.title}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div>
                              <div className="font-medium">{ticket.customerName}</div>
                              <div className="text-sm text-gray-500">{ticket.customerPhone}</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-1">
                              {getCategoryIcon(ticket.category)}
                              <Badge variant="outline">{ticket.category}</Badge>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={getPriorityBadgeVariant(ticket.priority)}>
                              {ticket.priority}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={getStatusBadgeVariant(ticket.status)} className="flex items-center space-x-1">
                              {getStatusIcon(ticket.status)}
                              <span>{ticket.status.replace('_', ' ')}</span>
                            </Badge>
                          </TableCell>
                          <TableCell>{ticket.assignedTo || 'Unassigned'}</TableCell>
                          <TableCell>
                            {ticket.responseTime ? `${ticket.responseTime}h` : 'N/A'}
                          </TableCell>
                          <TableCell>{new Date(ticket.createdAt).toLocaleDateString()}</TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                data-testid={`button-view-ticket-${ticket.id}`}
                              >
                                <Eye className="w-3 h-3" />
                              </Button>
                              <Select onValueChange={(status) => updateTicketStatus.mutate({ ticketId: ticket.id, status })}>
                                <SelectTrigger className="h-7 w-24">
                                  <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="open">Open</SelectItem>
                                  <SelectItem value="in_progress">In Progress</SelectItem>
                                  <SelectItem value="waiting_customer">Waiting</SelectItem>
                                  <SelectItem value="resolved">Resolved</SelectItem>
                                  <SelectItem value="closed">Closed</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Knowledge Base Tab */}
        <TabsContent value="knowledge" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Knowledge Base</CardTitle>
              <CardDescription>Manage help articles and documentation for customers</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Article</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Views</TableHead>
                    <TableHead>Helpful Rating</TableHead>
                    <TableHead>Author</TableHead>
                    <TableHead>Last Updated</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {kbLoading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        Loading knowledge base...
                      </TableCell>
                    </TableRow>
                  ) : knowledgeBase.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        No knowledge base articles found
                      </TableCell>
                    </TableRow>
                  ) : (
                    knowledgeBase.map((article) => (
                      <TableRow key={article.id} data-testid={`row-article-${article.id}`}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{article.title}</div>
                            <div className="text-sm text-gray-500">
                              {article.tags.map((tag, index) => (
                                <Badge key={index} variant="outline" className="mr-1 text-xs">
                                  {tag}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{article.category}</Badge>
                        </TableCell>
                        <TableCell>{article.views.toLocaleString()}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-1">
                            <Star className="w-3 h-3 text-yellow-500" />
                            <span>{((article.helpful / article.views) * 100).toFixed(1)}%</span>
                          </div>
                        </TableCell>
                        <TableCell>{article.author}</TableCell>
                        <TableCell>{new Date(article.lastUpdated).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              data-testid={`button-view-article-${article.id}`}
                            >
                              <Eye className="w-3 h-3" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              data-testid={`button-edit-article-${article.id}`}
                            >
                              Edit
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Disputes Tab */}
        <TabsContent value="disputes" className="space-y-4">
          <Card data-testid="card-disputes">
            <CardHeader>
              <CardTitle>Dispute Resolution</CardTitle>
              <CardDescription>Manage transaction disputes and conflicts</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="border rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Payment Not Received</h4>
                      <p className="text-sm text-gray-500">Dispute #1001 - Kwame Asante vs. Grace Seller</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant="destructive">High Priority</Badge>
                      <Badge variant="outline">Mediation</Badge>
                      <Button size="sm" data-testid="button-resolve-dispute">Resolve</Button>
                    </div>
                  </div>
                </div>
                <div className="border rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Product Quality Issue</h4>
                      <p className="text-sm text-gray-500">Dispute #1002 - Akosua Mensah vs. John Vendor</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant="secondary">Medium Priority</Badge>
                      <Badge variant="outline">Investigation</Badge>
                      <Button size="sm" data-testid="button-investigate-dispute">Investigate</Button>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Agents Tab */}
        <TabsContent value="agents" className="space-y-4">
          <Card data-testid="card-agents">
            <CardHeader>
              <CardTitle>Support Agents</CardTitle>
              <CardDescription>Manage support team performance and assignments</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Agent</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Active Tickets</TableHead>
                    <TableHead>Avg Response Time</TableHead>
                    <TableHead>Customer Rating</TableHead>
                    <TableHead>Languages</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow data-testid="row-agent-1">
                    <TableCell>
                      <div>
                        <div className="font-medium">Sarah Admin</div>
                        <div className="text-sm text-gray-500">Senior Agent</div>
                      </div>
                    </TableCell>
                    <TableCell><Badge variant="default">Online</Badge></TableCell>
                    <TableCell>8 tickets</TableCell>
                    <TableCell>1.2 hours</TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-1">
                        <Star className="w-3 h-3 text-yellow-500" />
                        <span>4.8</span>
                      </div>
                    </TableCell>
                    <TableCell>English, Twi, Ga</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm" data-testid="button-view-agent-1">
                        <Eye className="w-3 h-3" />
                      </Button>
                    </TableCell>
                  </TableRow>
                  <TableRow data-testid="row-agent-2">
                    <TableCell>
                      <div>
                        <div className="font-medium">John Support</div>
                        <div className="text-sm text-gray-500">Agent</div>
                      </div>
                    </TableCell>
                    <TableCell><Badge variant="secondary">Away</Badge></TableCell>
                    <TableCell>5 tickets</TableCell>
                    <TableCell>2.1 hours</TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-1">
                        <Star className="w-3 h-3 text-yellow-500" />
                        <span>4.5</span>
                      </div>
                    </TableCell>
                    <TableCell>English, Ewe</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm" data-testid="button-view-agent-2">
                        <Eye className="w-3 h-3" />
                      </Button>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-4">
          <Card data-testid="card-analytics">
            <CardHeader>
              <CardTitle>Support Analytics</CardTitle>
              <CardDescription>Performance metrics and insights</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="border rounded-lg p-4">
                  <div className="text-sm font-medium text-gray-500">Total Tickets (30 days)</div>
                  <div className="text-2xl font-bold">487</div>
                  <div className="text-sm text-green-600 flex items-center">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    12% increase
                  </div>
                </div>
                <div className="border rounded-lg p-4">
                  <div className="text-sm font-medium text-gray-500">Avg Resolution Time</div>
                  <div className="text-2xl font-bold">2.4h</div>
                  <div className="text-sm text-green-600">Within SLA</div>
                </div>
                <div className="border rounded-lg p-4">
                  <div className="text-sm font-medium text-gray-500">Customer Satisfaction</div>
                  <div className="text-2xl font-bold">94.2%</div>
                  <div className="text-sm text-yellow-600">Excellent rating</div>
                </div>
                <div className="border rounded-lg p-4">
                  <div className="text-sm font-medium text-gray-500">First Response Time</div>
                  <div className="text-2xl font-bold">18 min</div>
                  <div className="text-sm text-blue-600">Fast response</div>
                </div>
                <div className="border rounded-lg p-4">
                  <div className="text-sm font-medium text-gray-500">Escalation Rate</div>
                  <div className="text-2xl font-bold">3.8%</div>
                  <div className="text-sm text-green-600">Low escalations</div>
                </div>
                <div className="border rounded-lg p-4">
                  <div className="text-sm font-medium text-gray-500">Agent Utilization</div>
                  <div className="text-2xl font-bold">87%</div>
                  <div className="text-sm text-blue-600">Optimal usage</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}