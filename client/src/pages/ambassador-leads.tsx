import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UserPlus, Phone, MapPin, Store, Clock, CheckCircle, AlertCircle, Plus, TrendingUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface Lead {
  id: string;
  name: string;
  phone: string;
  businessName?: string;
  businessType: string;
  status: 'new' | 'contacted' | 'interested' | 'onboarding' | 'converted' | 'lost';
  location?: string;
  notes?: string;
  createdAt: string;
  lastContactedAt?: string;
  conversionPotential: 'low' | 'medium' | 'high';
}

export default function AmbassadorLeads() {
  const [activeTab, setActiveTab] = useState("pipeline");
  const [showAddLead, setShowAddLead] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const { toast } = useToast();

  // Fetch leads
  const { data: leads = [], isLoading } = useQuery<Lead[]>({
    queryKey: ['/api/ambassador/leads'],
    refetchInterval: 60000, // Refresh every minute
  });

  // Add lead mutation
  const addLeadMutation = useMutation({
    mutationFn: async (leadData: Partial<Lead>) => {
      return await apiRequest('/api/ambassador/leads', {
        method: 'POST',
        body: leadData
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/ambassador/leads'] });
      toast({
        title: "Lead Added",
        description: "New lead has been added to your pipeline.",
      });
      setShowAddLead(false);
    }
  });

  // Update lead status mutation
  const updateLeadMutation = useMutation({
    mutationFn: async ({ leadId, updates }: { leadId: string; updates: Partial<Lead> }) => {
      return await apiRequest(`/api/ambassador/leads/${leadId}`, {
        method: 'PATCH',
        body: updates
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/ambassador/leads'] });
      toast({
        title: "Lead Updated",
        description: "Lead status has been updated.",
      });
    }
  });

  // Filter leads by status
  const filterLeads = (status?: string) => {
    if (!status) return leads;
    return leads.filter(lead => lead.status === status);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new': return 'bg-blue-100 text-blue-800';
      case 'contacted': return 'bg-yellow-100 text-yellow-800';
      case 'interested': return 'bg-green-100 text-green-800';
      case 'onboarding': return 'bg-purple-100 text-purple-800';
      case 'converted': return 'bg-green-100 text-green-800';
      case 'lost': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPotentialColor = (potential: string) => {
    switch (potential) {
      case 'high': return 'text-green-600';
      case 'medium': return 'text-yellow-600';
      case 'low': return 'text-gray-600';
      default: return 'text-gray-600';
    }
  };

  // Lead pipeline stats
  const pipelineStats = {
    new: filterLeads('new').length,
    contacted: filterLeads('contacted').length,
    interested: filterLeads('interested').length,
    onboarding: filterLeads('onboarding').length,
    converted: filterLeads('converted').length,
    lost: filterLeads('lost').length,
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-display font-bold text-gray-900">Recruitment Pipeline</h1>
            <p className="text-caption text-gray-600 mt-1">Grow your seller network with targeted recruitment</p>
          </div>
          <Button 
            onClick={() => setShowAddLead(true)}
            className="flex items-center gap-2"
            data-testid="button-add-lead"
          >
            <Plus className="w-4 h-4" />
            Add Lead
          </Button>
        </div>
      </div>

      {/* Pipeline Overview */}
      <div className="px-4 py-4">
        <div className="grid grid-cols-2 gap-3 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-caption text-gray-600">Active Leads</p>
                  <p className="text-title font-bold">{pipelineStats.new + pipelineStats.contacted + pipelineStats.interested}</p>
                </div>
                <UserPlus className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-caption text-gray-600">Conversions</p>
                  <p className="text-title font-bold">{pipelineStats.converted}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
            <TabsTrigger value="converted">Converted</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>

          <TabsContent value="pipeline" className="mt-4">
            <PipelineView 
              leads={leads} 
              onUpdateLead={updateLeadMutation.mutate}
              onViewLead={setSelectedLead}
            />
          </TabsContent>

          <TabsContent value="converted" className="mt-4">
            <div className="space-y-3">
              {filterLeads('converted').map((lead) => (
                <LeadCard
                  key={lead.id}
                  lead={lead}
                  onUpdateStatus={() => {}}
                  onViewDetails={() => setSelectedLead(lead)}
                  showActions={false}
                />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="insights" className="mt-4">
            <InsightsView leads={leads} />
          </TabsContent>
        </Tabs>
      </div>

      {/* Add Lead Dialog */}
      {showAddLead && (
        <AddLeadDialog
          onClose={() => setShowAddLead(false)}
          onAdd={addLeadMutation.mutate}
          isAdding={addLeadMutation.isPending}
        />
      )}

      {/* Lead Detail Dialog */}
      {selectedLead && (
        <LeadDetailDialog
          lead={selectedLead}
          onClose={() => setSelectedLead(null)}
          onUpdate={updateLeadMutation.mutate}
        />
      )}
    </div>
  );
}

interface PipelineViewProps {
  leads: Lead[];
  onUpdateLead: (params: { leadId: string; updates: Partial<Lead> }) => void;
  onViewLead: (lead: Lead) => void;
}

function PipelineView({ leads, onUpdateLead, onViewLead }: PipelineViewProps) {
  const statuses = ['new', 'contacted', 'interested', 'onboarding'];
  
  return (
    <div className="space-y-4">
      {statuses.map((status) => {
        const statusLeads = leads.filter(lead => lead.status === status);
        return (
          <div key={status}>
            <h3 className="text-title font-medium capitalize mb-2 flex items-center gap-2">
              {status} ({statusLeads.length})
            </h3>
            <div className="space-y-2">
              {statusLeads.map((lead) => (
                <LeadCard
                  key={lead.id}
                  lead={lead}
                  onUpdateStatus={(newStatus) => 
                    onUpdateLead({ leadId: lead.id, updates: { status: newStatus } })
                  }
                  onViewDetails={() => onViewLead(lead)}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

interface LeadCardProps {
  lead: Lead;
  onUpdateStatus: (status: 'new' | 'contacted' | 'interested' | 'onboarding' | 'converted' | 'lost') => void;
  onViewDetails: () => void;
  showActions?: boolean;
}

function LeadCard({ lead, onUpdateStatus, onViewDetails, showActions = true }: LeadCardProps) {
  const nextStatus = {
    'new': 'contacted',
    'contacted': 'interested',
    'interested': 'onboarding',
    'onboarding': 'converted'
  };

  const nextStatusLabel = {
    'new': 'Mark Contacted',
    'contacted': 'Mark Interested',
    'interested': 'Start Onboarding',
    'onboarding': 'Mark Converted'
  };

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div>
              <p className="text-title font-medium">{lead.name}</p>
              <p className="text-caption text-gray-600">{lead.businessName || 'No business name'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={getStatusColor(lead.status)}>
              {lead.status}
            </Badge>
            <div className={`w-2 h-2 rounded-full ${getPotentialColor(lead.conversionPotential)}`} 
                 style={{ backgroundColor: 'currentColor' }} />
          </div>
        </div>

        <div className="flex items-center gap-4 mb-3 text-caption text-gray-600">
          <div className="flex items-center gap-1">
            <Phone className="w-4 h-4" />
            {lead.phone}
          </div>
          {lead.location && (
            <div className="flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              {lead.location}
            </div>
          )}
          <div className="flex items-center gap-1">
            <Store className="w-4 h-4" />
            {lead.businessType}
          </div>
        </div>

        {showActions && (
          <div className="flex items-center gap-2">
            {nextStatus[lead.status as keyof typeof nextStatus] && (
              <Button
                size="sm"
                onClick={() => onUpdateStatus(nextStatus[lead.status as keyof typeof nextStatus] as 'new' | 'contacted' | 'interested' | 'onboarding' | 'converted' | 'lost')}
                data-testid={`button-advance-${lead.id}`}
              >
                {nextStatusLabel[lead.status as keyof typeof nextStatusLabel]}
              </Button>
            )}
            <Button
              size="sm"
              variant="outline"
              onClick={onViewDetails}
              data-testid={`button-view-${lead.id}`}
            >
              View Details
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface AddLeadDialogProps {
  onClose: () => void;
  onAdd: (leadData: Partial<Lead>) => void;
  isAdding: boolean;
}

function AddLeadDialog({ onClose, onAdd, isAdding }: AddLeadDialogProps) {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    businessName: '',
    businessType: 'retail',
    location: '',
    notes: '',
    conversionPotential: 'medium' as 'low' | 'medium' | 'high'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      ...formData,
      status: 'new'
    });
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Lead</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="name">Full Name *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              data-testid="input-lead-name"
            />
          </div>

          <div>
            <Label htmlFor="phone">Phone Number *</Label>
            <Input
              id="phone"
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              required
              data-testid="input-lead-phone"
            />
          </div>

          <div>
            <Label htmlFor="businessName">Business Name</Label>
            <Input
              id="businessName"
              value={formData.businessName}
              onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
              data-testid="input-business-name"
            />
          </div>

          <div>
            <Label htmlFor="businessType">Business Type *</Label>
            <Select value={formData.businessType} onValueChange={(value) => setFormData({ ...formData, businessType: value })}>
              <SelectTrigger data-testid="select-business-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="retail">Retail</SelectItem>
                <SelectItem value="restaurant">Restaurant</SelectItem>
                <SelectItem value="wholesale">Wholesale</SelectItem>
                <SelectItem value="mini_supermarket">Mini Supermarket</SelectItem>
                <SelectItem value="general_store">General Store</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              data-testid="input-location"
            />
          </div>

          <div>
            <Label htmlFor="potential">Conversion Potential</Label>
            <Select value={formData.conversionPotential} onValueChange={(value: 'low' | 'medium' | 'high') => setFormData({ ...formData, conversionPotential: value })}>
              <SelectTrigger data-testid="select-potential">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
              data-testid="textarea-notes"
            />
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" disabled={isAdding} className="flex-1" data-testid="button-submit-lead">
              {isAdding ? "Adding..." : "Add Lead"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface LeadDetailDialogProps {
  lead: Lead;
  onClose: () => void;
  onUpdate: (params: { leadId: string; updates: Partial<Lead> }) => void;
}

function LeadDetailDialog({ lead, onClose, onUpdate }: LeadDetailDialogProps) {
  const [notes, setNotes] = useState(lead.notes || '');

  const handleUpdateNotes = () => {
    onUpdate({ leadId: lead.id, updates: { notes } });
    onClose();
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{lead.name}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4 text-caption">
            <div>
              <p className="font-medium text-gray-900">Phone</p>
              <p className="text-gray-600">{lead.phone}</p>
            </div>
            <div>
              <p className="font-medium text-gray-900">Business</p>
              <p className="text-gray-600">{lead.businessName || 'N/A'}</p>
            </div>
            <div>
              <p className="font-medium text-gray-900">Type</p>
              <p className="text-gray-600 capitalize">{lead.businessType}</p>
            </div>
            <div>
              <p className="font-medium text-gray-900">Location</p>
              <p className="text-gray-600">{lead.location || 'N/A'}</p>
            </div>
            <div>
              <p className="font-medium text-gray-900">Status</p>
              <Badge className={getStatusColor(lead.status)}>{lead.status}</Badge>
            </div>
            <div>
              <p className="font-medium text-gray-900">Potential</p>
              <p className={`capitalize ${getPotentialColor(lead.conversionPotential)}`}>
                {lead.conversionPotential}
              </p>
            </div>
          </div>

          <div>
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
              placeholder="Add notes about this lead..."
              data-testid="textarea-lead-notes"
            />
          </div>

          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Close
            </Button>
            <Button onClick={handleUpdateNotes} className="flex-1" data-testid="button-update-notes">
              Update Notes
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface InsightsViewProps {
  leads: Lead[];
}

function InsightsView({ leads }: InsightsViewProps) {
  const totalLeads = leads.length;
  const converted = leads.filter(l => l.status === 'converted').length;
  const conversionRate = totalLeads > 0 ? ((converted / totalLeads) * 100).toFixed(1) : '0';

  const businessTypeBreakdown = leads.reduce((acc, lead) => {
    acc[lead.businessType] = (acc[lead.businessType] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-title">Conversion Metrics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-2xl font-bold text-green-600">{conversionRate}%</p>
              <p className="text-caption text-gray-600">Conversion Rate</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-blue-600">{totalLeads}</p>
              <p className="text-caption text-gray-600">Total Leads</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-title">Business Type Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {Object.entries(businessTypeBreakdown).map(([type, count]) => (
              <div key={type} className="flex justify-between items-center">
                <span className="capitalize text-caption">{type}</span>
                <span className="font-medium">{count}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function getStatusColor(status: string) {
  switch (status) {
    case 'new': return 'bg-blue-100 text-blue-800';
    case 'contacted': return 'bg-yellow-100 text-yellow-800';
    case 'interested': return 'bg-green-100 text-green-800';
    case 'onboarding': return 'bg-purple-100 text-purple-800';
    case 'converted': return 'bg-green-100 text-green-800';
    case 'lost': return 'bg-red-100 text-red-800';
    default: return 'bg-gray-100 text-gray-800';
  }
}

function getPotentialColor(potential: string) {
  switch (potential) {
    case 'high': return 'text-green-600';
    case 'medium': return 'text-yellow-600';
    case 'low': return 'text-gray-600';
    default: return 'text-gray-600';
  }
}