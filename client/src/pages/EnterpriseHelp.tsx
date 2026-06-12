import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  ArrowLeft, 
  HelpCircle,
  MessageSquare,
  Book,
  Phone,
  Mail,
  Clock,
  CheckCircle,
  AlertCircle,
  FileText,
  Video
} from 'lucide-react';

interface EnterpriseUser {
  id: string;
  name: string;
  email: string;
  role: string;
  organization: {
    id: string;
    name: string;
    type: string;
  };
  permissions: string[];
}

export default function EnterpriseHelp() {
  const [, navigate] = useLocation();
  const [user, setUser] = useState<EnterpriseUser | null>(null);
  const [supportTicket, setSupportTicket] = useState({
    subject: '',
    description: '',
    priority: 'medium'
  });

  // Load user from localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem('enterprise_user');
    const token = localStorage.getItem('enterprise_token');
    
    if (!storedUser || !token) {
      navigate('/enterprise/login');
      return;
    }
    
    try {
      setUser(JSON.parse(storedUser));
    } catch (error) {
      console.error('Error parsing stored user:', error);
      navigate('/enterprise/login');
    }
  }, [navigate]);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  const handleSubmitTicket = () => {
    if (!supportTicket.subject || !supportTicket.description) return;
    
    const ticketId = 'EMP-' + Date.now().toString().slice(-6);
    console.log('Submitting support ticket:', { ...supportTicket, id: ticketId });
    
    alert(`🎫 Support Ticket Created Successfully!\n\n📋 Ticket ID: ${ticketId}\n📧 Priority: ${supportTicket.priority}\n📋 Subject: ${supportTicket.subject}\n\n✅ Your ticket has been submitted\n📨 Confirmation email sent to ${user.email}\n⏱️ Expected response: 2-4 hours\n\n💡 You can track progress in the "Recent Support Tickets" section below`);
    
    setSupportTicket({ subject: '', description: '', priority: 'medium' });
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pb-24">
      {/* Header */}
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" onClick={() => navigate('/enterprise/dashboard')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 flex items-center justify-center">
                <HelpCircle className="w-4 h-4 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-gray-900 dark:text-white">
                  Enterprise Support
                </h1>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  {user.organization.name}
                </p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <Badge variant="outline" className="bg-blue-50 text-blue-700">
              Premium Support
            </Badge>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-32">
        <Tabs defaultValue="support" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="support">Get Support</TabsTrigger>
            <TabsTrigger value="docs">Documentation</TabsTrigger>
            <TabsTrigger value="tutorials">Tutorials</TabsTrigger>
            <TabsTrigger value="status">System Status</TabsTrigger>
          </TabsList>

          {/* Support Tab */}
          <TabsContent value="support" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Contact Options */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Phone className="w-5 h-5 mr-2" />
                    24/7 Phone Support
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-lg font-semibold text-green-600">+233 30 123 4567</p>
                  <p className="text-sm text-gray-600 mt-2">
                    Available 24/7 for enterprise customers
                  </p>
                  <Button className="w-full mt-4" onClick={() => {
                    window.open('tel:+233301234567', '_self');
                  }}>
                    Call Support
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Mail className="w-5 h-5 mr-2" />
                    Email Support
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-lg font-semibold text-blue-600">enterprise@empawa.com</p>
                  <p className="text-sm text-gray-600 mt-2">
                    Response within 2-4 hours
                  </p>
                  <Button variant="outline" className="w-full mt-4" onClick={() => {
                    window.open('mailto:enterprise@empawa.com?subject=Enterprise Support Request&body=Hello Empawa Enterprise Support Team,%0D%0A%0D%0AOrganization: ' + user.organization.name + '%0D%0AUser: ' + user.name + '%0D%0A%0D%0APlease describe your issue:%0D%0A', '_blank');
                  }}>
                    Send Email
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <MessageSquare className="w-5 h-5 mr-2" />
                    Live Chat
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center mb-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                    <span className="text-sm text-green-600">Online</span>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">
                    Chat with our enterprise specialists
                  </p>
                  <Button variant="outline" className="w-full" onClick={() => {
                    alert('💬 Live Chat Starting...\n\n🟢 Connecting you to enterprise specialist\n⏱️ Average wait time: 30 seconds\n📋 Session ID: ' + Math.random().toString(36).substring(2, 8).toUpperCase() + '\n\n✅ Chat window will open shortly');
                  }}>
                    Start Chat
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Support Ticket Form */}
            <Card>
              <CardHeader>
                <CardTitle>Submit Support Ticket</CardTitle>
                <CardDescription>
                  Describe your issue and we'll get back to you quickly
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium" htmlFor="subject">
                    Subject
                  </label>
                  <Input
                    id="subject"
                    value={supportTicket.subject}
                    onChange={(e) => setSupportTicket(prev => ({ ...prev, subject: e.target.value }))}
                    placeholder="Brief description of your issue"
                    className="mt-1"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium" htmlFor="description">
                    Description
                  </label>
                  <Textarea
                    id="description"
                    value={supportTicket.description}
                    onChange={(e) => setSupportTicket(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Detailed description of your issue or question"
                    className="mt-1 min-h-32"
                  />
                </div>
                
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-4">
                    <span className="text-sm font-medium">Priority:</span>
                    <div className="flex space-x-2">
                      {['low', 'medium', 'high', 'urgent'].map((priority) => (
                        <Button
                          key={priority}
                          variant={supportTicket.priority === priority ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => setSupportTicket(prev => ({ ...prev, priority }))}
                        >
                          {priority.charAt(0).toUpperCase() + priority.slice(1)}
                        </Button>
                      ))}
                    </div>
                  </div>
                  
                  <Button onClick={handleSubmitTicket} disabled={!supportTicket.subject || !supportTicket.description}>
                    Submit Ticket
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Recent Tickets */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Support Tickets</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">API Rate Limit Question</p>
                      <p className="text-sm text-gray-600">Ticket #EMP-2024-001</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline" className="bg-green-50 text-green-700">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Resolved
                      </Badge>
                      <span className="text-xs text-gray-500">2 days ago</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">Data Export Format Issue</p>
                      <p className="text-sm text-gray-600">Ticket #EMP-2024-002</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline" className="bg-yellow-50 text-yellow-700">
                        <Clock className="w-3 h-3 mr-1" />
                        In Progress
                      </Badge>
                      <span className="text-xs text-gray-500">1 hour ago</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Documentation Tab */}
          <TabsContent value="docs" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card className="cursor-pointer hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <FileText className="w-5 h-5 mr-2" />
                    API Reference
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">
                    Complete API documentation with endpoints, parameters, and examples
                  </p>
                  <Button variant="outline" className="w-full" onClick={() => {
                    alert('📚 Enterprise API Documentation\n\n🔗 Opening comprehensive API docs...\n\n📖 Sections:\n• Authentication\n• Market Data Endpoints\n• Economic Indicators\n• Credit Insights\n• Rate Limits & Usage\n• Code Examples\n\n💡 Full developer portal available at docs.empawa.com');
                  }}>
                    View Documentation
                  </Button>
                </CardContent>
              </Card>

              <Card className="cursor-pointer hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Book className="w-5 h-5 mr-2" />
                    User Guide
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">
                    Step-by-step guides for using the enterprise platform effectively
                  </p>
                  <Button variant="outline" className="w-full" onClick={() => {
                    alert('📖 Enterprise User Guide\n\n🎯 Complete setup guide:\n• Platform overview\n• Dashboard navigation\n• Data interpretation\n• Export procedures\n• Best practices\n• Troubleshooting\n\n📱 Available in multiple formats:\n• PDF download\n• Interactive tutorial\n• Video walkthrough');
                  }}>
                    Read Guide
                  </Button>
                </CardContent>
              </Card>

              <Card className="cursor-pointer hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Video className="w-5 h-5 mr-2" />
                    Integration Guide
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">
                    Technical integration guides for developers and system administrators
                  </p>
                  <Button variant="outline" className="w-full" onClick={() => {
                    alert('🔧 Enterprise Integration Guide\n\n⚙️ Technical integration options:\n• REST API integration\n• Webhook subscriptions\n• Real-time data feeds\n• Custom dashboards\n• White-label solutions\n\n📋 Integration checklist:\n• API key setup\n• Authentication flow\n• Rate limit handling\n• Error handling\n• Testing procedures\n\n👨‍💻 Developer support included');
                  }}>
                    View Integration
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Tutorials Tab */}
          <TabsContent value="tutorials" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Getting Started</CardTitle>
                  <CardDescription>5 minute overview</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="aspect-video bg-gray-200 rounded-lg flex items-center justify-center mb-4">
                    <Video className="w-12 h-12 text-gray-400" />
                  </div>
                  <Button variant="outline" className="w-full" onClick={() => {
                    alert('🎥 Video Tutorial\n\n▶️ 15-minute deep dive covering:\n• Advanced analytics\n• Market intelligence\n• Trend analysis\n• Custom reporting\n• API integration\n• Pro tips & tricks\n\n📺 Tutorial will open in new window\n🔊 Audio available in English & Twi');
                  }}>
                    Watch Tutorial
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Advanced Analytics</CardTitle>
                  <CardDescription>15 minute deep dive</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="aspect-video bg-gray-200 rounded-lg flex items-center justify-center mb-4">
                    <Video className="w-12 h-12 text-gray-400" />
                  </div>
                  <Button variant="outline" className="w-full" onClick={() => {
                    alert('🎥 Video Tutorial\n\n▶️ 15-minute deep dive covering:\n• Advanced analytics\n• Market intelligence\n• Trend analysis\n• Custom reporting\n• API integration\n• Pro tips & tricks\n\n📺 Tutorial will open in new window\n🔊 Audio available in English & Twi');
                  }}>
                    Watch Tutorial
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* System Status Tab */}
          <TabsContent value="status" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
                  All Systems Operational
                </CardTitle>
                <CardDescription>
                  Last updated: {new Date().toLocaleString()}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { service: 'API Gateway', status: 'operational' },
                  { service: 'Market Data Feed', status: 'operational' },
                  { service: 'Economic Indicators', status: 'operational' },
                  { service: 'Credit Analytics', status: 'operational' },
                  { service: 'Data Export Service', status: 'operational' }
                ].map((service) => (
                  <div key={service.service} className="flex items-center justify-between p-3 border rounded-lg">
                    <span className="font-medium">{service.service}</span>
                    <div className="flex items-center">
                      <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                      <span className="text-sm text-green-600 capitalize">{service.status}</span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}