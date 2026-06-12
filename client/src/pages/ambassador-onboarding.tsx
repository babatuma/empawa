import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  MapPin, 
  GraduationCap, 
  Users, 
  Briefcase, 
  DollarSign, 
  Star, 
  Clock,
  CheckCircle,
  ArrowRight,
  Phone,
  Camera,
  Target,
  TrendingUp
} from 'lucide-react';

export default function AmbassadorOnboarding() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    // Personal Info
    fullName: '',
    phone: '',
    email: '',
    age: '',
    
    // Qualification Data
    education: '',
    experience: '',
    localKnowledge: '',
    networkSize: '0',
    preferredTerritory: '',
    
    // Motivation
    whyAmbassador: '',
    availableHours: '',
    monthlyTarget: '',
  });

  const territories = [
    'Osu/Oxford Street', 'Circle/Kawukudi', 'Kaneshie Market', 'Makola Market',
    'Dansoman', 'Tema Station', 'Achimota', 'Madina', 'Kasoa', 'Lapaz'
  ];

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const nextStep = () => setStep(prev => Math.min(prev + 1, 4));
  const prevStep = () => setStep(prev => Math.max(prev - 1, 1));

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Hero Header */}
      <div className="bg-gradient-to-r from-blue-600 to-green-600 text-white py-12">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold mb-4">🚀 Become an Empawa Ambassador</h1>
          <p className="text-xl opacity-90 mb-6">
            Transform your local knowledge into sustainable income. Join Ghana's digital commerce revolution.
          </p>
          <div className="flex items-center justify-center space-x-6 text-sm">
            <div className="flex items-center">
              <DollarSign className="w-5 h-5 mr-2" />
              GH₵500-2,000/month
            </div>
            <div className="flex items-center">
              <Users className="w-5 h-5 mr-2" />
              Build 20-50 shop network
            </div>
            <div className="flex items-center">
              <Star className="w-5 h-5 mr-2" />
              Become community leader
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className={`flex items-center justify-center w-10 h-10 rounded-full ${
                  step >= i
                    ? 'bg-green-500 text-white'
                    : step === i
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 text-gray-500'
                }`}
              >
                {step > i ? <CheckCircle className="w-5 h-5" /> : i}
              </div>
            ))}
          </div>
          <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
            <span>Personal Info</span>
            <span>Qualifications</span>
            <span>Territory</span>
            <span>Review</span>
          </div>
        </div>

        {/* Step Content */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              {step === 1 && <Phone className="w-5 h-5 mr-2" />}
              {step === 2 && <GraduationCap className="w-5 h-5 mr-2" />}
              {step === 3 && <MapPin className="w-5 h-5 mr-2" />}
              {step === 4 && <Target className="w-5 h-5 mr-2" />}
              {step === 1 && "Personal Information"}
              {step === 2 && "Your Qualifications"}
              {step === 3 && "Territory & Commitment"}
              {step === 4 && "Application Review"}
            </CardTitle>
            <CardDescription>
              {step === 1 && "Let's start with your basic information"}
              {step === 2 && "Tell us about your background and experience"}
              {step === 3 && "Choose your territory and set your goals"}
              {step === 4 && "Review your application before submitting"}
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* Step 1: Personal Info */}
            {step === 1 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="fullName">Full Name *</Label>
                  <Input
                    id="fullName"
                    value={formData.fullName}
                    onChange={(e) => handleInputChange('fullName', e.target.value)}
                    placeholder="Enter your full name"
                    data-testid="input-full-name"
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    placeholder="+233 XX XXX XXXX"
                    data-testid="input-phone"
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="your.email@gmail.com"
                    data-testid="input-email"
                  />
                </div>
                <div>
                  <Label htmlFor="age">Age *</Label>
                  <Select onValueChange={(value) => handleInputChange('age', value)}>
                    <SelectTrigger data-testid="select-age">
                      <SelectValue placeholder="Select your age range" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="18-22">18-22 years</SelectItem>
                      <SelectItem value="23-27">23-27 years</SelectItem>
                      <SelectItem value="28-35">28-35 years</SelectItem>
                      <SelectItem value="36+">36+ years</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {/* Step 2: Qualifications */}
            {step === 2 && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="education">Education Level *</Label>
                  <Select onValueChange={(value) => handleInputChange('education', value)}>
                    <SelectTrigger data-testid="select-education">
                      <SelectValue placeholder="Select your highest education" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="university">University Graduate</SelectItem>
                      <SelectItem value="diploma">Diploma/HND</SelectItem>
                      <SelectItem value="shs">Senior High School</SelectItem>
                      <SelectItem value="technical">Technical/Vocational</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="experience">Previous Experience *</Label>
                  <Textarea
                    id="experience"
                    value={formData.experience}
                    onChange={(e) => handleInputChange('experience', e.target.value)}
                    placeholder="Tell us about your sales, business, or customer service experience..."
                    className="min-h-[100px]"
                    data-testid="textarea-experience"
                  />
                </div>

                <div>
                  <Label htmlFor="localKnowledge">Local Knowledge *</Label>
                  <Textarea
                    id="localKnowledge"
                    value={formData.localKnowledge}
                    onChange={(e) => handleInputChange('localKnowledge', e.target.value)}
                    placeholder="Why do you know your preferred area well? How long have you lived/worked there?"
                    className="min-h-[100px]"
                    data-testid="textarea-local-knowledge"
                  />
                </div>

                <div>
                  <Label htmlFor="networkSize">Shop Owner Connections *</Label>
                  <Select onValueChange={(value) => handleInputChange('networkSize', value)}>
                    <SelectTrigger data-testid="select-network-size">
                      <SelectValue placeholder="How many shop owners do you know personally?" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1-5">1-5 shop owners</SelectItem>
                      <SelectItem value="6-15">6-15 shop owners</SelectItem>
                      <SelectItem value="16-30">16-30 shop owners</SelectItem>
                      <SelectItem value="30+">30+ shop owners</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {/* Step 3: Territory & Commitment */}
            {step === 3 && (
              <div className="space-y-6">
                <div>
                  <Label htmlFor="territory">Preferred Territory *</Label>
                  <Select onValueChange={(value) => handleInputChange('preferredTerritory', value)}>
                    <SelectTrigger data-testid="select-territory">
                      <SelectValue placeholder="Choose your preferred area" />
                    </SelectTrigger>
                    <SelectContent>
                      {territories.map((territory) => (
                        <SelectItem key={territory} value={territory}>{territory}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-gray-500 mt-1">
                    You'll have exclusive rights to recruit shops in this area
                  </p>
                </div>

                <div>
                  <Label htmlFor="availableHours">Weekly Availability *</Label>
                  <Select onValueChange={(value) => handleInputChange('availableHours', value)}>
                    <SelectTrigger data-testid="select-availability">
                      <SelectValue placeholder="How many hours per week?" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="10-20">10-20 hours/week (Part-time)</SelectItem>
                      <SelectItem value="20-30">20-30 hours/week (Serious)</SelectItem>
                      <SelectItem value="30-40">30-40 hours/week (Full-time)</SelectItem>
                      <SelectItem value="40+">40+ hours/week (Dedicated)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="monthlyTarget">Monthly Earnings Goal *</Label>
                  <Select onValueChange={(value) => handleInputChange('monthlyTarget', value)}>
                    <SelectTrigger data-testid="select-target">
                      <SelectValue placeholder="What's your target monthly income?" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="300-500">GH₵300-500</SelectItem>
                      <SelectItem value="500-1000">GH₵500-1,000</SelectItem>
                      <SelectItem value="1000-2000">GH₵1,000-2,000</SelectItem>
                      <SelectItem value="2000+">GH₵2,000+</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="whyAmbassador">Why Ambassador? *</Label>
                  <Textarea
                    id="whyAmbassador"
                    value={formData.whyAmbassador}
                    onChange={(e) => handleInputChange('whyAmbassador', e.target.value)}
                    placeholder="What motivates you to become an Empawa Ambassador?"
                    className="min-h-[80px]"
                    data-testid="textarea-motivation"
                  />
                </div>
              </div>
            )}

            {/* Step 4: Review */}
            {step === 4 && (
              <div className="space-y-6">
                <div className="bg-green-50 dark:bg-green-900/20 p-6 rounded-lg">
                  <h3 className="text-lg font-semibold mb-4 flex items-center">
                    <CheckCircle className="w-5 h-5 mr-2 text-green-600" />
                    Application Summary
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <strong>Name:</strong> {formData.fullName}
                    </div>
                    <div>
                      <strong>Phone:</strong> {formData.phone}
                    </div>
                    <div>
                      <strong>Education:</strong> {formData.education}
                    </div>
                    <div>
                      <strong>Territory:</strong> {formData.preferredTerritory}
                    </div>
                    <div>
                      <strong>Network Size:</strong> {formData.networkSize}
                    </div>
                    <div>
                      <strong>Target Income:</strong> {formData.monthlyTarget}
                    </div>
                  </div>
                </div>

                <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-lg">
                  <h4 className="font-semibold mb-3">🎯 Next Steps After Approval:</h4>
                  <ol className="list-decimal list-inside space-y-2 text-sm">
                    <li>Phone interview with our team (15 minutes)</li>
                    <li>2-day training program (Product photography, customer service)</li>
                    <li>Territory assignment and shop recruitment targets</li>
                    <li>First month challenge: Recruit 10 shops, earn GH₵200 bonus</li>
                    <li>Start earning commissions on every sale!</li>
                  </ol>
                </div>

                <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    By submitting this application, you agree to our Ambassador Terms and Conditions.
                    Selected candidates will be contacted within 3-5 business days.
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Navigation Buttons */}
        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={prevStep}
            disabled={step === 1}
            data-testid="button-previous"
          >
            Previous
          </Button>
          
          {step < 4 ? (
            <Button
              onClick={nextStep}
              className="bg-blue-600 hover:bg-blue-700"
              data-testid="button-next"
            >
              Next Step
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button
              className="bg-green-600 hover:bg-green-700"
              data-testid="button-submit"
            >
              Submit Application
              <TrendingUp className="w-4 h-4 ml-2" />
            </Button>
          )}
        </div>

        {/* Success Metrics */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="text-center p-6">
            <div className="text-2xl font-bold text-green-600">500+</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Active Ambassadors</div>
          </Card>
          <Card className="text-center p-6">
            <div className="text-2xl font-bold text-blue-600">GH₵850</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Average Monthly Earnings</div>
          </Card>
          <Card className="text-center p-6">
            <div className="text-2xl font-bold text-purple-600">15,000+</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Shops Connected</div>
          </Card>
        </div>
      </div>
    </div>
  );
}