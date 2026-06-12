import React from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  MapPin, 
  Smartphone, 
  DollarSign, 
  TrendingUp, 
  Users, 
  CheckCircle, 
  Star,
  Clock,
  Target,
  Award
} from 'lucide-react';

export default function CollectorInfo() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-12">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-blue-600 via-purple-600 to-green-600 text-white">
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl font-bold mb-4" data-testid="title-collector-hero">
              Earn with Empawa
            </h1>
            <p className="text-xl mb-6 opacity-90">
              Help your community stay informed about market prices while earning money
            </p>
            <div className="flex flex-wrap justify-center gap-4 mb-8">
              <Badge className="bg-white/20 text-white px-4 py-2 text-sm">
                📱 Work from anywhere
              </Badge>
              <Badge className="bg-white/20 text-white px-4 py-2 text-sm">
                💰 Earn GH₵3-15 per report
              </Badge>
              <Badge className="bg-white/20 text-white px-4 py-2 text-sm">
                ⏱️ 2-5 minutes per task
              </Badge>
            </div>
            <Link href="/collector-apply">
              <Button size="lg" className="bg-white text-purple-600 hover:bg-gray-100" data-testid="button-start-earning">
                Start Earning Today
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* How It Works */}
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-900 dark:text-white">
            How It Works
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8 mb-12">
            <Card className="text-center" data-testid="card-step-1">
              <CardHeader>
                <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Smartphone className="w-8 h-8 text-blue-600" />
                </div>
                <CardTitle className="text-xl">1. Apply & Train</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">
                  Quick application with your phone number. Complete a 5-minute training on price collection.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="text-center" data-testid="card-step-2">
              <CardHeader>
                <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MapPin className="w-8 h-8 text-green-600" />
                </div>
                <CardTitle className="text-xl">2. Visit Markets</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">
                  Visit markets in your area and record current prices using our simple app or WhatsApp.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="text-center" data-testid="card-step-3">
              <CardHeader>
                <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center mx-auto mb-4">
                  <DollarSign className="w-8 h-8 text-purple-600" />
                </div>
                <CardTitle className="text-xl">3. Get Paid</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">
                  Earn money for verified reports. Weekly payouts via Mobile Money plus bonus Empawa Coins.
                </CardDescription>
              </CardContent>
            </Card>
          </div>

          {/* Earnings Breakdown */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-8 mb-12 shadow-sm">
            <h3 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white text-center">
              Your Earning Potential
            </h3>
            
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h4 className="font-semibold text-lg mb-4 text-gray-900 dark:text-white flex items-center gap-2">
                  <Target className="w-5 h-5" />
                  Per Report Earnings
                </h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 dark:text-gray-300">Basic price report</span>
                    <span className="font-semibold text-green-600">GH₵3</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 dark:text-gray-300">With photo verification</span>
                    <span className="font-semibold text-green-600">GH₵5</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 dark:text-gray-300">Market trend analysis</span>
                    <span className="font-semibold text-green-600">GH₵8</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 dark:text-gray-300">Special assignments</span>
                    <span className="font-semibold text-green-600">GH₵15</span>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="font-semibold text-lg mb-4 text-gray-900 dark:text-white flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Weekly Potential
                </h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 dark:text-gray-300">Part-time (10 reports)</span>
                    <span className="font-semibold text-blue-600">GH₵30-80</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 dark:text-gray-300">Regular (25 reports)</span>
                    <span className="font-semibold text-blue-600">GH₵100-200</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 dark:text-gray-300">Active (50 reports)</span>
                    <span className="font-semibold text-blue-600">GH₵200-400</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 dark:text-gray-300">Top performer</span>
                    <span className="font-semibold text-blue-600">GH₵500+</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Benefits */}
          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-yellow-500" />
                  Build Your Reputation
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-sm">Earn Market Hero badge</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-sm">Boost your credit score</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-sm">Qualify for Ambassador program</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-sm">Access to exclusive opportunities</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-blue-500" />
                  Flexible Schedule
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-sm">Work on your own schedule</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-sm">Choose your preferred markets</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-sm">Work as little or as much as you want</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-sm">No minimum commitment required</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Success Stories */}
          <div className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 rounded-xl p-8 mb-12">
            <h3 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white text-center">
              Success Stories
            </h3>
            
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Award className="w-6 h-6 text-green-600" />
                </div>
                <p className="font-semibold text-gray-900 dark:text-white">Akosua M.</p>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">Makola Market</p>
                <p className="text-xs text-gray-500">
                  "I earn GH₵300 per week collecting prices after work. It's helped me save for my shop!"
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
                <p className="font-semibold text-gray-900 dark:text-white">Kwame A.</p>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">Kaneshie Market</p>
                <p className="text-xs text-gray-500">
                  "Started as a collector, now I'm an Ambassador managing a team of 15 collectors."
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center mx-auto mb-3">
                  <TrendingUp className="w-6 h-6 text-purple-600" />
                </div>
                <p className="font-semibold text-gray-900 dark:text-white">Fatima I.</p>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">Tamale Central</p>
                <p className="text-xs text-gray-500">
                  "My accuracy score of 98% got me promoted to Senior Collector with higher payouts."
                </p>
              </div>
            </div>
          </div>

          {/* CTA Section */}
          <div className="text-center bg-white dark:bg-gray-800 rounded-xl p-8 shadow-sm">
            <h3 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
              Ready to Start Earning?
            </h3>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Join thousands of Ghanaians already earning with Empawa
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/collector-apply">
                <Button size="lg" className="bg-purple-600 hover:bg-purple-700" data-testid="button-apply-collector">
                  Apply Now
                </Button>
              </Link>
              <Link href="/price-check-hub">
                <Button variant="outline" size="lg" data-testid="button-see-tasks">
                  See Available Tasks
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}