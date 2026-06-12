import React from 'react';
import { Link } from 'wouter';
import { 
  MessageSquare, 
  Phone, 
  Mail, 
  HelpCircle, 
  ArrowLeft,
  CheckCircle,
  Clock,
  Shield,
  Zap
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function SupportSimple() {
  const faqs = [
    {
      question: "How do I check prices on Empawa?",
      answer: "Just tap the 'Prices' tab and search for any product. We'll show you real-time prices from trusted sellers across Ghana."
    },
    {
      question: "Is Empawa free to use?",
      answer: "Yes! Price checking and browsing sellers is completely free. Join to get price alerts and start saving money."
    },
    {
      question: "How can I save money with Empawa?",
      answer: "Join Empawa to set price alerts, track your savings, and get notified when prices drop. Our users save an average of ₵150+ per month!"
    },
    {
      question: "How do I contact sellers?",
      answer: "Join Empawa to message sellers directly through our app. You can also call them using the phone numbers shown on their profiles."
    },
    {
      question: "What areas does Empawa cover?",
      answer: "We cover major markets in Accra, Kumasi, Tamale, Cape Coast, and Volta regions. More areas coming soon!"
    }
  ];

  const benefits = [
    {
      icon: Zap,
      title: "Instant Price Checks",
      description: "Get real-time prices from trusted sellers"
    },
    {
      icon: Shield,
      title: "Verified Sellers",
      description: "All sellers are verified for your safety"
    },
    {
      icon: CheckCircle,
      title: "Save Money",
      description: "Users save ₵150+ per month on average"
    },
    {
      icon: Clock,
      title: "Price Alerts",
      description: "Get notified when prices drop (Join required)"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20">
      <div className="max-w-2xl mx-auto p-4 space-y-6">
        
        {/* Header */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4 mb-4">
              <Link href="/">
                <Button variant="outline" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>
              </Link>
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Help & Support
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                  Get help and learn about Empawa
                </p>
              </div>
            </div>
            
            {/* Why Join CTA */}
            <div className="bg-gradient-to-r from-green-500 to-blue-500 rounded-xl p-6 text-white text-center">
              <h2 className="text-xl font-bold mb-2">🇬🇭 Start Saving Money Today!</h2>
              <p className="text-white/90 mb-4">
                Join thousands of Ghanaians who save money with smart price alerts
              </p>
              <Link href="/login">
                <Button className="bg-white text-green-600 hover:bg-gray-100 font-semibold">
                  Join Free - Start Saving ₵150+/month
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Key Benefits */}
        <Card>
          <CardHeader>
            <CardTitle>Why Use Empawa?</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              {benefits.map((benefit, index) => (
                <div key={index} className="text-center p-4 rounded-lg bg-gray-50 dark:bg-gray-800">
                  <benefit.icon className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                  <h3 className="font-semibold text-sm text-gray-900 dark:text-white">
                    {benefit.title}
                  </h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                    {benefit.description}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* FAQs */}
        <Card>
          <CardHeader>
            <CardTitle>Frequently Asked Questions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {faqs.map((faq, index) => (
                <div key={index} className="border-b border-gray-200 dark:border-gray-700 pb-4 last:border-b-0 last:pb-0">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2 flex items-start gap-2">
                    <HelpCircle className="w-4 h-4 mt-0.5 text-blue-600 flex-shrink-0" />
                    {faq.question}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm ml-6">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Contact Options */}
        <Card>
          <CardHeader>
            <CardTitle>Need More Help?</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center gap-4 p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20">
                <div className="w-10 h-10 bg-blue-100 dark:bg-blue-800 rounded-lg flex items-center justify-center">
                  <MessageSquare className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 dark:text-white">WhatsApp Support</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Quick help via WhatsApp</p>
                </div>
                <Button variant="outline" size="sm">
                  Chat Now
                </Button>
              </div>
              
              <div className="flex items-center gap-4 p-4 rounded-lg bg-green-50 dark:bg-green-900/20">
                <div className="w-10 h-10 bg-green-100 dark:bg-green-800 rounded-lg flex items-center justify-center">
                  <Phone className="w-5 h-5 text-green-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 dark:text-white">Call Support</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">+233 XX XXX XXXX</p>
                </div>
                <Button variant="outline" size="sm">
                  Call
                </Button>
              </div>
              
              <div className="flex items-center gap-4 p-4 rounded-lg bg-purple-50 dark:bg-purple-900/20">
                <div className="w-10 h-10 bg-purple-100 dark:bg-purple-800 rounded-lg flex items-center justify-center">
                  <Mail className="w-5 h-5 text-purple-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 dark:text-white">Email Support</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">help@empawa.com</p>
                </div>
                <Button variant="outline" size="sm">
                  Email
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Final CTA */}
        <Card>
          <CardContent className="p-6 text-center">
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Ready to Start Saving?
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Join thousands of smart Ghanaians using Empawa to save money every day
              </p>
              <Link href="/login">
                <Button size="lg" className="bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white font-semibold px-8">
                  Join Empawa Free
                </Button>
              </Link>
              <div className="text-xs text-gray-500 mt-2">
                🇬🇭 Trusted by Ghanaians • 100% Free to Join
              </div>
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}