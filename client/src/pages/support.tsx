import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { HelpCircle, MessageSquare, Phone, Clock, CheckCircle2, AlertCircle, Package, ArrowLeft } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import type { SupportTicket, HelpContent } from "@shared/schema";
import { insertSupportTicketSchema } from "@shared/schema";
import { z } from "zod";

const createTicketSchema = insertSupportTicketSchema.extend({
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
});

const priorityColors = {
  low: "bg-green-100 text-green-800 border-green-200",
  medium: "bg-yellow-100 text-yellow-800 border-yellow-200", 
  high: "bg-red-100 text-red-800 border-red-200",
  urgent: "bg-purple-100 text-purple-800 border-purple-200",
};

const statusIcons = {
  open: AlertCircle,
  in_progress: Clock,
  resolved: CheckCircle2,
  closed: CheckCircle2,
};

export default function SupportPage() {
  const [activeTab, setActiveTab] = useState<'help' | 'tickets'>('help');
  const [showCreateTicket, setShowCreateTicket] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState<any>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch help content
  const { data: helpContent, isLoading: helpLoading } = useQuery({
    queryKey: ['/api/help'],
    queryFn: async () => {
      const response = await fetch('/api/help');
      return await response.json();
    },
  });

  // Fetch support tickets
  const { data: tickets, isLoading: ticketsLoading } = useQuery({
    queryKey: ['/api/support/tickets'],
    queryFn: async () => {
      const response = await fetch('/api/support/tickets');
      const data = await response.json();
      // Ensure we always return an array
      return Array.isArray(data) ? data : [];
    },
    enabled: activeTab === 'tickets',
  });

  const form = useForm({
    resolver: zodResolver(createTicketSchema),
    defaultValues: {
      title: "",
      description: "",
      category: "general",
      priority: "medium",
    },
  });

  // Create support ticket mutation
  const createTicketMutation = useMutation({
    mutationFn: async (data: z.infer<typeof createTicketSchema>) => {
      const response = await fetch('/api/support/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || 'Failed to create ticket');
      }
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/support/tickets'] });
      toast({ title: "Support ticket created!", description: "We'll get back to you soon." });
      form.reset();
      setShowCreateTicket(false);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create support ticket", variant: "destructive" });
    }
  });

  const onSubmit = (data: z.infer<typeof createTicketSchema>) => {
    createTicketMutation.mutate(data);
  };

  return (
    <div className="container mx-auto p-4 max-w-4xl pb-32">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-2" data-testid="heading-support">Help & Support</h1>
        <p className="text-muted-foreground" data-testid="text-support-description">
          Find answers to common questions or get personalized help
        </p>
      </div>

      {/* Tab navigation */}
      <div className="flex space-x-1 mb-6 bg-muted p-1 rounded-lg">
        <Button
          variant={activeTab === 'help' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setActiveTab('help')}
          className="flex-1"
          data-testid="button-tab-help"
        >
          <HelpCircle size={16} className="mr-2" />
          Help Center
        </Button>
        <Button
          variant={activeTab === 'tickets' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setActiveTab('tickets')}
          className="flex-1"
          data-testid="button-tab-tickets"
        >
          <MessageSquare size={16} className="mr-2" />
          My Tickets
        </Button>
      </div>

      {/* Article Detail View */}
      {selectedArticle && (
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedArticle(null)}
              data-testid="button-back-to-help"
            >
              <ArrowLeft size={16} className="mr-2" />
              Back to Help
            </Button>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle data-testid="text-article-detail-title">{selectedArticle.title}</CardTitle>
              <CardDescription>
                <span data-testid="text-article-detail-category">{selectedArticle.category}</span> • 
                <span data-testid="text-article-detail-views"> {selectedArticle.viewCount || 0} views</span>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div 
                className="text-sm leading-relaxed space-y-3 text-foreground"
                data-testid="content-article-detail"
              >
                {selectedArticle.content.split('\n').map((paragraph: string, index: number) => (
                  paragraph.trim() && (
                    <p key={index} className="text-sm leading-relaxed">
                      {paragraph.replace(/\*\*(.*?)\*\*/g, '$1').replace(/📱|📞|💳|✨|👍|⭐|📸|🔍/g, '')}
                    </p>
                  )
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Help Center Tab */}
      {activeTab === 'help' && !selectedArticle && (
        <div className="space-y-6">
          {helpLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
              <p className="mt-4 text-muted-foreground">Loading help articles...</p>
            </div>
          ) : (
            <>
              {/* Quick actions */}
              <div className="grid gap-4 md:grid-cols-3">
                <Card 
                  className="cursor-pointer hover:shadow-md transition-shadow" 
                  data-testid="card-quick-momo"
                  onClick={() => {
                    setActiveTab('tickets');
                    setShowCreateTicket(true);
                    form.setValue('category', 'mobile_money');
                    form.setValue('title', 'Mobile Money Payment Issue');
                  }}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <Phone size={20} className="text-green-600" />
                      </div>
                      <div>
                        <CardTitle className="text-sm">Mobile Money Help</CardTitle>
                        <CardDescription className="text-xs">Payment issues & setup</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                </Card>

                <Card 
                  className="cursor-pointer hover:shadow-md transition-shadow" 
                  data-testid="card-quick-products"
                  onClick={() => {
                    setActiveTab('tickets');
                    setShowCreateTicket(true);
                    form.setValue('category', 'products');
                    form.setValue('title', 'Product Listing Help');
                  }}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <Package size={20} className="text-blue-600" />
                      </div>
                      <div>
                        <CardTitle className="text-sm">Product Listing</CardTitle>
                        <CardDescription className="text-xs">Photos & descriptions</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                </Card>

                <Card 
                  className="cursor-pointer hover:shadow-md transition-shadow" 
                  data-testid="card-quick-contact"
                  onClick={() => {
                    setActiveTab('tickets');
                    setShowCreateTicket(true);
                    form.setValue('category', 'general');
                    form.setValue('title', 'General Support Request');
                  }}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        <MessageSquare size={20} className="text-purple-600" />
                      </div>
                      <div>
                        <CardTitle className="text-sm">Contact Support</CardTitle>
                        <CardDescription className="text-xs">Get personal help</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              </div>

              {/* Help articles */}
              <div className="space-y-4">
                <h2 className="text-lg font-semibold" data-testid="heading-help-articles">Popular Help Articles</h2>
                
                <div className="space-y-3">
                  {Array.isArray(helpContent) ? helpContent.map((article) => (
                    <Card 
                      key={article.id} 
                      className="cursor-pointer hover:shadow-md transition-shadow" 
                      data-testid={`card-article-${article.id}`}
                      onClick={() => setSelectedArticle(article)}
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <CardTitle className="text-base" data-testid={`text-article-title-${article.id}`}>
                              {article.title}
                            </CardTitle>
                            
                            <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                              <span data-testid={`text-article-category-${article.id}`}>{article.category}</span>
                              <span data-testid={`text-article-views-${article.id}`}>{article.viewCount || 0} views</span>
                            </div>
                          </div>
                          
                          <Badge variant="secondary" data-testid={`badge-article-type-${article.id}`}>
                            {article.contentType}
                          </Badge>
                        </div>
                      </CardHeader>
                    </Card>
                  )) : null}
                </div>

                {Array.isArray(helpContent) && helpContent.length === 0 && (
                  <div className="text-center py-8">
                    <HelpCircle size={48} className="mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2" data-testid="text-no-help">No help articles yet</h3>
                    <p className="text-muted-foreground" data-testid="text-no-help-message">
                      Help content is being added. Contact support for immediate help.
                    </p>
                  </div>
                )}
              </div>

              {/* Contact support button */}
              <div className="text-center">
                <Button
                  onClick={() => {
                    setActiveTab('tickets');
                    setShowCreateTicket(true);
                  }}
                  size="lg"
                  data-testid="button-contact-support"
                >
                  <MessageSquare size={20} className="mr-2" />
                  Contact Support
                </Button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Support Tickets Tab */}
      {activeTab === 'tickets' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold" data-testid="heading-my-tickets">My Support Tickets</h2>
            
            <Button 
              onClick={() => setShowCreateTicket(!showCreateTicket)}
              data-testid="button-create-ticket"
            >
              Create New Ticket
            </Button>
          </div>

          {/* Create ticket form */}
          {showCreateTicket && (
            <Card data-testid="card-create-ticket">
              <CardHeader>
                <CardTitle>Create Support Ticket</CardTitle>
                <CardDescription>Describe your issue and we'll help you resolve it</CardDescription>
              </CardHeader>
              
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Title</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Brief description of your issue" 
                              {...field} 
                              data-testid="input-ticket-title"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="category"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Category</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-ticket-category">
                                  <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="general">General</SelectItem>
                                <SelectItem value="mobile_money">Mobile Money</SelectItem>
                                <SelectItem value="payment">Payments</SelectItem>
                                <SelectItem value="product_listing">Product Listing</SelectItem>
                                <SelectItem value="account">Account</SelectItem>
                                <SelectItem value="technical">Technical</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="priority"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Priority</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-ticket-priority">
                                  <SelectValue placeholder="Select priority" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="low">Low</SelectItem>
                                <SelectItem value="medium">Medium</SelectItem>
                                <SelectItem value="high">High</SelectItem>
                                <SelectItem value="urgent">Urgent</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Please describe your issue in detail..."
                              rows={4}
                              {...field}
                              data-testid="input-ticket-description"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="flex gap-2">
                      <Button 
                        type="submit" 
                        disabled={createTicketMutation.isPending}
                        data-testid="button-submit-ticket"
                      >
                        {createTicketMutation.isPending ? "Creating..." : "Create Ticket"}
                      </Button>
                      
                      <Button 
                        type="button" 
                        variant="outline"
                        onClick={() => setShowCreateTicket(false)}
                        data-testid="button-cancel-ticket"
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>
          )}

          {/* Tickets list */}
          {ticketsLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
              <p className="mt-4 text-muted-foreground">Loading your tickets...</p>
            </div>
          ) : (
            <div className="space-y-4">
              {(Array.isArray(tickets) && tickets.length > 0) ? tickets.map((ticket) => {
                const StatusIcon = statusIcons[ticket.status as keyof typeof statusIcons] || AlertCircle;
                
                return (
                  <Card key={ticket.id} className="cursor-pointer hover:shadow-md transition-shadow" data-testid={`card-ticket-${ticket.id}`}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <CardTitle className="text-base" data-testid={`text-ticket-title-${ticket.id}`}>
                              {ticket.title}
                            </CardTitle>
                            <Badge 
                              variant="outline"
                              className={`text-xs ${priorityColors[ticket.priority] || priorityColors.medium}`}
                              data-testid={`badge-ticket-priority-${ticket.id}`}
                            >
                              {ticket.priority}
                            </Badge>
                          </div>
                          
                          <CardDescription className="text-sm" data-testid={`text-ticket-number-${ticket.id}`}>
                            #{ticket.ticketNumber} • {ticket.category}
                          </CardDescription>
                        </div>
                        
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <StatusIcon size={16} />
                          <span data-testid={`text-ticket-status-${ticket.id}`}>{ticket.status}</span>
                        </div>
                      </div>
                      
                      <div className="text-sm text-muted-foreground mt-2" data-testid={`text-ticket-created-${ticket.id}`}>
                        Created {ticket.createdAt ? new Date(ticket.createdAt).toLocaleDateString() : 'Unknown'}
                      </div>
                    </CardHeader>
                  </Card>
                );
              }) : null}
              
              {Array.isArray(tickets) && tickets.length === 0 && (
                <div className="text-center py-12">
                  <MessageSquare size={48} className="mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2" data-testid="text-no-tickets">No support tickets yet</h3>
                  <p className="text-muted-foreground mb-4" data-testid="text-no-tickets-message">
                    Create your first support ticket to get help with any issues.
                  </p>
                  <Button 
                    onClick={() => setShowCreateTicket(true)}
                    data-testid="button-create-first-ticket"
                  >
                    Create Your First Ticket
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}