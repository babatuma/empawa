import React, { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { SellerMarketHeader } from '@/components/SellerMarketHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { 
  Search, 
  MessageSquare, 
  Phone, 
  Clock, 
  DollarSign,
  ShoppingCart,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Zap,
  Mic
} from 'lucide-react';

interface SmartCustomerCard {
  id: string;
  name: string;
  phone: string;
  lastActivity: string;
  priority: 'high' | 'medium' | 'low';
  context: {
    type: 'payment_overdue' | 'wants_to_buy' | 'regular_check_in' | 'price_inquiry';
    description: string;
    amount?: number;
    daysOverdue?: number;
    suggestedAction: string;
    templates: string[];
  };
  unreadCount: number;
  relationship: {
    totalSpent: number;
    lastPurchase: string;
    trustScore: 'high' | 'medium' | 'low';
  };
}

export default function SmartCustomerMessages() {
  const [, navigate] = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const queryClient = useQueryClient();

  // Smart customer data with business intelligence
  const smartCustomers: SmartCustomerCard[] = [
    {
      id: '1',
      name: 'Afia Serwaa',
      phone: '+233244123456',
      lastActivity: '2 hours ago',
      priority: 'high',
      context: {
        type: 'payment_overdue',
        description: 'GH₵45 overdue for 2 days',
        amount: 45,
        daysOverdue: 2,
        suggestedAction: 'Send friendly payment reminder',
        templates: [
          'Hi Afia! Just a friendly reminder about your GH₵45 payment 😊',
          'Hope you\'re well! Could you help with the GH₵45 when convenient?',
          'Quick reminder: GH₵45 payment due. Thanks for your business! 🙏'
        ]
      },
      unreadCount: 0,
      relationship: {
        totalSpent: 450,
        lastPurchase: 'Rice & Gari - 2 days ago',
        trustScore: 'high'
      }
    },
    {
      id: '2',
      name: 'Kojo Mensah',
      phone: '+233501987654',
      lastActivity: '1 hour ago',
      priority: 'high',
      context: {
        type: 'wants_to_buy',
        description: 'Asked about plantain prices',
        suggestedAction: 'Quote current prices & confirm availability',
        templates: [
          'Hi Kojo! Fresh plantain available at GH₵12/bunch today 🍌',
          'Good plantain in stock - GH₵12/bunch. Want me to reserve some?',
          'Kojo! Got the plantain you wanted - GH₵12/bunch. Ready now!'
        ]
      },
      unreadCount: 2,
      relationship: {
        totalSpent: 280,
        lastPurchase: 'Plantain - 1 week ago',
        trustScore: 'high'
      }
    },
    {
      id: '3',
      name: 'Ama Boateng',
      phone: '+233277456789',
      lastActivity: '1 day ago',
      priority: 'medium',
      context: {
        type: 'regular_check_in',
        description: 'Regular customer - haven\'t heard from her',
        suggestedAction: 'Check in with special offer',
        templates: [
          'Hi Ama! How are you? Got fresh gari today - your favorite! 😊',
          'Thinking of you! Special price on gari today - GH₵8/cup just for you',
          'Hope you\'re well Ama! Fresh supplies just arrived 🌾'
        ]
      },
      unreadCount: 0,
      relationship: {
        totalSpent: 320,
        lastPurchase: 'Gari - 1 week ago',
        trustScore: 'high'
      }
    },
    {
      id: '4',
      name: 'Kwame Asante',
      phone: '+233555123789',
      lastActivity: '3 hours ago',
      priority: 'medium',
      context: {
        type: 'price_inquiry',
        description: 'Comparing rice prices with other sellers',
        suggestedAction: 'Competitive quote + value proposition',
        templates: [
          'Hi Kwame! Best rice price today - GH₵22/bag. Quality guaranteed! 🌾',
          'Kwame, my rice is GH₵22/bag - fresher than others & I deliver free!',
          'Special for you Kwame: GH₵22/bag + free delivery. Ready now!'
        ]
      },
      unreadCount: 1,
      relationship: {
        totalSpent: 180,
        lastPurchase: 'Rice - 2 weeks ago',
        trustScore: 'medium'
      }
    }
  ];

  // Business Intelligence Insights
  const businessInsights = [
    {
      icon: TrendingUp,
      title: 'Hot Product Alert',
      description: '3 customers asked about plantain today',
      action: 'Consider bulk purchase',
      color: 'green'
    },
    {
      icon: AlertCircle,
      title: 'Payment Reminders',
      description: '2 customers have overdue payments',
      action: 'Send friendly reminders',
      color: 'orange'
    },
    {
      icon: ShoppingCart,
      title: 'Regular Customers',
      description: '1 regular customer hasn\'t ordered in a week',
      action: 'Check in with special offer',
      color: 'blue'
    }
  ];

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300';
      case 'medium': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300';
      default: return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300';
    }
  };

  const getContextIcon = (type: string) => {
    switch (type) {
      case 'payment_overdue': return <Clock className="w-4 h-4 text-red-500" />;
      case 'wants_to_buy': return <ShoppingCart className="w-4 h-4 text-green-500" />;
      case 'regular_check_in': return <CheckCircle className="w-4 h-4 text-blue-500" />;
      case 'price_inquiry': return <DollarSign className="w-4 h-4 text-purple-500" />;
      default: return <MessageSquare className="w-4 h-4 text-gray-500" />;
    }
  };

  const getTrustBadge = (score: string) => {
    const colors = {
      high: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
      medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300',
      low: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
    };
    return colors[score as keyof typeof colors];
  };

  const handleCustomerChat = (customer: SmartCustomerCard) => {
    // Navigate to smart chat with customer context
    navigate(`/smart-chat/${customer.id}?context=${customer.context.type}`);
  };

  const handleQuickTemplate = (customerId: string, template: string) => {
    // Send quick template message
    console.log(`Sending to ${customerId}: ${template}`);
    // This would integrate with the messaging system
  };

  const filteredCustomers = smartCustomers.filter(customer => 
    customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    customer.context.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-black pb-24">
      <div className="max-w-md mx-auto">
        
        {/* Universal Header */}
        <SellerMarketHeader 
          title="Smart Messaging" 
          showBackButton 
          onBackClick={() => navigate('/seller')}
        />

        {/* Business Intelligence Cards */}
        <div className="px-4 py-4 space-y-3">
          <h3 className="text-white text-sm font-medium mb-3">💡 Business Insights</h3>
          {businessInsights.map((insight, index) => (
            <Card key={index} className="bg-gray-900 border-gray-700">
              <CardContent className="p-4">
                <div className="flex items-start space-x-3">
                  <div className={`p-2 rounded-lg ${
                    insight.color === 'green' ? 'bg-green-900/30' :
                    insight.color === 'orange' ? 'bg-orange-900/30' : 'bg-blue-900/30'
                  }`}>
                    <insight.icon className={`w-4 h-4 ${
                      insight.color === 'green' ? 'text-green-400' :
                      insight.color === 'orange' ? 'text-orange-400' : 'text-blue-400'
                    }`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-white font-medium text-sm">{insight.title}</h4>
                    <p className="text-gray-400 text-xs mt-1">{insight.description}</p>
                    <p className="text-purple-400 text-xs mt-2 font-medium">{insight.action}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Search */}
        <div className="px-4 pb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search customers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-gray-900 border-gray-700 text-white placeholder-gray-400"
              data-testid="search-customers"
            />
          </div>
        </div>

        {/* Smart Customer Cards */}
        <div className="px-4 space-y-3">
          <h3 className="text-white text-sm font-medium">💬 Smart Customer Messages</h3>
          
          {filteredCustomers.map((customer) => (
            <Card key={customer.id} className="bg-gray-900 border-gray-700 overflow-hidden">
              <CardContent className="p-0">
                {/* Customer Header */}
                <div 
                  className="p-4 cursor-pointer hover:bg-gray-800 transition-colors"
                  onClick={() => handleCustomerChat(customer)}
                >
                  <div className="flex items-start space-x-3">
                    <div className="relative">
                      <Avatar className="w-12 h-12">
                        <AvatarFallback className={getTrustBadge(customer.relationship.trustScore)}>
                          {customer.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      {customer.unreadCount > 0 && (
                        <Badge className="absolute -top-1 -right-1 bg-red-500 text-white text-xs min-w-[18px] h-5 flex items-center justify-center rounded-full">
                          {customer.unreadCount}
                        </Badge>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="text-white font-medium truncate">{customer.name}</h4>
                        <div className="flex items-center space-x-2">
                          <Badge className={getPriorityColor(customer.priority)}>
                            {customer.priority}
                          </Badge>
                          {getContextIcon(customer.context.type)}
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2 mb-2">
                        <p className="text-yellow-400 text-sm font-medium">
                          {customer.context.description}
                        </p>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <p className="text-gray-400 text-xs">
                          💰 Total: GH₵{customer.relationship.totalSpent} • {customer.lastActivity}
                        </p>
                        <div className="flex items-center space-x-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="p-2 text-white hover:bg-gray-700"
                            onClick={(e) => {
                              e.stopPropagation();
                              window.location.href = `tel:${customer.phone}`;
                            }}
                          >
                            <Phone className="w-4 h-4 text-green-400" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick Action Templates */}
                <div className="border-t border-gray-700 p-3 bg-gray-800/50">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-gray-400 text-xs">✨ {customer.context.suggestedAction}</p>
                    <Zap className="w-3 h-3 text-purple-400" />
                  </div>
                  <div className="space-y-2">
                    {customer.context.templates.slice(0, 1).map((template, index) => (
                      <Button
                        key={index}
                        size="sm"
                        variant="outline"
                        className="w-full text-left justify-start text-xs h-auto py-2 border-gray-600 text-gray-300 hover:bg-gray-700 hover:text-white"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleQuickTemplate(customer.id, template);
                        }}
                      >
                        <MessageSquare className="w-3 h-3 mr-2 flex-shrink-0" />
                        <span className="truncate">{template}</span>
                      </Button>
                    ))}
                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white text-xs h-8"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCustomerChat(customer);
                        }}
                      >
                        <MessageSquare className="w-3 h-3 mr-1" />
                        Chat
                      </Button>
                      <Button
                        size="sm"
                        className="flex-1 bg-purple-600 hover:bg-purple-700 text-white text-xs h-8"
                        onClick={(e) => {
                          e.stopPropagation();
                          // Voice message functionality
                        }}
                      >
                        <Mic className="w-3 h-3 mr-1" />
                        Voice
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredCustomers.length === 0 && (
          <div className="text-center py-12 px-4">
            <MessageSquare className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">
              No customers found
            </h3>
            <p className="text-gray-400 mb-6 max-w-sm mx-auto">
              Try searching with different keywords.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}