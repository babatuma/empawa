import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { 
  Users, 
  TrendingUp, 
  MapPin, 
  DollarSign, 
  Trophy, 
  Building2,
  ArrowRight,
  Star,
  Target,
  BarChart3,
  GraduationCap,
  Briefcase,
  Phone,
  Mail,
  FileText,
  CheckCircle,
  Heart,
  Globe,
  Smartphone,
  Car,
  ShoppingBag
} from "lucide-react";

export default function Partnership() {
  const [selectedPath, setSelectedPath] = useState<'business' | 'youth' | null>(null);
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    location: '',
    experience: '',
    motivation: '',
    pathType: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In real app, this would submit to API
    alert(`Application submitted for ${selectedPath} path! We'll contact you within 48 hours.`);
  };

  const resetForm = () => {
    setSelectedPath(null);
    setFormData({
      fullName: '',
      phone: '',
      email: '',
      location: '',
      experience: '',
      motivation: '',
      pathType: ''
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-green-50 dark:from-gray-900 dark:to-gray-800 pb-32">
      <div className="max-w-6xl mx-auto p-4 space-y-12">
        
        {/* SEO Hero Section */}
        <div className="text-center pt-8 pb-12">
          <Badge className="mb-6 bg-gradient-to-r from-purple-100 to-blue-100 text-purple-800 px-4 py-2">
            Ghana's Economic Infrastructure Platform
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Empawa: Digital Financial Operating System for Ghana's Informal Economy
          </h1>
          <p className="text-xl text-muted-foreground max-w-4xl mx-auto mb-8">
            Partnering with government and foundations to create 10,000+ digital jobs while formalizing 
            Ghana's ₵40 billion informal economy through innovative dual-path ambassador programs.
          </p>
          
          {/* Key Metrics for SEO */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto">
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600 mb-2">10,000+</div>
              <div className="text-sm text-muted-foreground">Youth Employment Target</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">₵40B</div>
              <div className="text-sm text-muted-foreground">Informal Economy Value</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">16</div>
              <div className="text-sm text-muted-foreground">Regions Nationwide</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-600 mb-2">2M+</div>
              <div className="text-sm text-muted-foreground">Youth to Empower</div>
            </div>
          </div>
        </div>

        {/* Trust & Credibility Section */}
        <div className="space-y-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold mb-4">Proven Track Record in Ghana</h2>
            <p className="text-lg text-muted-foreground mb-8">
              Our approach builds on successful models that have transformed Ghana's economy
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {/* Financial Services */}
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="text-center">
                <div className="w-16 h-16 bg-blue-500 rounded-xl mx-auto mb-4 flex items-center justify-center">
                  <Smartphone className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-xl">Financial Services Excellence</CardTitle>
                <p className="text-sm text-muted-foreground">Leveraging Ghana's mobile money success</p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="text-sm">Community-based distribution</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="text-sm">Trusted local partnerships</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="text-sm">Scalable technology platform</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Technology Innovation */}
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="text-center">
                <div className="w-16 h-16 bg-green-500 rounded-xl mx-auto mb-4 flex items-center justify-center">
                  <Car className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-xl">Digital Innovation</CardTitle>
                <p className="text-sm text-muted-foreground">Modern technology meets local needs</p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="text-sm">Mobile-first design</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="text-sm">Flexible participation options</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="text-sm">Real-time business insights</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Cultural Understanding */}
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="text-center">
                <div className="w-16 h-16 bg-orange-500 rounded-xl mx-auto mb-4 flex items-center justify-center">
                  <ShoppingBag className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-xl">Cultural Authenticity</CardTitle>
                <p className="text-sm text-muted-foreground">Built for Ghana, by Ghanaians</p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="text-sm">Traditional commerce wisdom</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="text-sm">Mentorship-based growth</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="text-sm">Community-centered approach</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Path Selection or Form */}
        {!selectedPath ? (
          <>
            {/* Dual Path Options */}
            <div className="space-y-8">
              <div className="text-center">
                <h2 className="text-3xl font-bold mb-4">Empawa's Dual-Path Ambassador Program</h2>
                <p className="text-lg text-muted-foreground mb-8">
                  Based on proven Ghanaian models, we offer two pathways to economic empowerment
                </p>
              </div>
              
              <div className="grid md:grid-cols-2 gap-8">
                
                {/* Business Partnership Path */}
                <Card 
                  className="cursor-pointer hover:shadow-xl transition-all border-2 hover:border-blue-300"
                  onClick={() => setSelectedPath('business')}
                >
                  <CardHeader className="text-center pb-4">
                    <div className="w-20 h-20 bg-blue-500 rounded-xl mx-auto mb-4 flex items-center justify-center">
                      <Briefcase className="w-10 h-10 text-white" />
                    </div>
                    <CardTitle className="text-2xl">Business Partnership Track</CardTitle>
                    <p className="text-muted-foreground">For established entrepreneurs with existing operations</p>
                    <Badge className="mt-2 bg-blue-100 text-blue-800">Like MTN Agent Shop Owners</Badge>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                        <span className="text-sm">Territory ownership with operational autonomy</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                        <span className="text-sm">Revenue sharing with existing team structures</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                        <span className="text-sm">B2B partnership agreements & support</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                        <span className="text-sm">Scale existing operations digitally</span>
                      </div>
                    </div>
                    
                    <div className="pt-4 border-t">
                      <div className="grid grid-cols-2 gap-4 text-center">
                        <div>
                          <div className="text-2xl font-bold text-blue-600 mb-1">20-30%</div>
                          <div className="text-xs text-muted-foreground">Commission Range</div>
                        </div>
                        <div>
                          <div className="text-2xl font-bold text-blue-600 mb-1">Immediate</div>
                          <div className="text-xs text-muted-foreground">Revenue Start</div>
                        </div>
                      </div>
                    </div>
                    
                    <Button className="w-full bg-blue-500 hover:bg-blue-600 text-white py-3">
                      Apply for Business Partnership <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </CardContent>
                </Card>

                {/* Youth Empowerment Path */}
                <Card 
                  className="cursor-pointer hover:shadow-xl transition-all border-2 hover:border-green-300"
                  onClick={() => setSelectedPath('youth')}
                >
                  <CardHeader className="text-center pb-4">
                    <div className="w-20 h-20 bg-green-500 rounded-xl mx-auto mb-4 flex items-center justify-center">
                      <GraduationCap className="w-10 h-10 text-white" />
                    </div>
                    <CardTitle className="text-2xl">Youth Empowerment Track</CardTitle>
                    <p className="text-muted-foreground">For ambitious youth building from the ground up</p>
                    <Badge className="mt-2 bg-green-100 text-green-800">Like Trading Apprentices</Badge>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                        <span className="text-sm">Comprehensive training & certification program</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                        <span className="text-sm">Mentorship from experienced ambassadors</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                        <span className="text-sm">Gradual territory building with support</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                        <span className="text-sm">Clear pathway to business ownership</span>
                      </div>
                    </div>
                    
                    <div className="pt-4 border-t">
                      <div className="grid grid-cols-2 gap-4 text-center">
                        <div>
                          <div className="text-2xl font-bold text-green-600 mb-1">15-25%</div>
                          <div className="text-xs text-muted-foreground">Growing Commission</div>
                        </div>
                        <div>
                          <div className="text-2xl font-bold text-green-600 mb-1">6 Months</div>
                          <div className="text-xs text-muted-foreground">Training Period</div>
                        </div>
                      </div>
                    </div>
                    
                    <Button className="w-full bg-green-500 hover:green-600 text-white py-3">
                      Join Youth Empowerment Program <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Government & Foundation Partnership Section */}
            <Card className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 border-purple-200">
              <CardContent className="p-8">
                <div className="text-center mb-8">
                  <div className="flex items-center justify-center gap-6 mb-6">
                    <Globe className="w-12 h-12 text-purple-500" />
                    <Heart className="w-12 h-12 text-red-500" />
                    <Building2 className="w-12 h-12 text-blue-500" />
                  </div>
                  <h3 className="text-2xl font-bold mb-4">Strategic Partnership Opportunities</h3>
                  <p className="text-lg text-muted-foreground mb-6 max-w-3xl mx-auto">
                    Empawa partners with government agencies, international foundations, and development organizations 
                    to create measurable economic impact across Ghana's 16 regions.
                  </p>
                </div>
                
                <div className="grid md:grid-cols-3 gap-6 mb-8">
                  <div className="text-center p-6 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                    <Building2 className="w-8 h-8 text-blue-500 mx-auto mb-4" />
                    <div className="font-bold text-lg mb-2">Government Partnership</div>
                    <div className="text-sm text-muted-foreground mb-4">
                      Youth employment implementation partner for national economic development initiatives
                    </div>
                    <ul className="text-xs text-left space-y-1">
                      <li>• NABCO alumni integration</li>
                      <li>• Digital Ghana agenda alignment</li>
                      <li>• Informal sector formalization</li>
                    </ul>
                  </div>
                  <div className="text-center p-6 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                    <Globe className="w-8 h-8 text-purple-500 mx-auto mb-4" />
                    <div className="font-bold text-lg mb-2">Foundation Grants</div>
                    <div className="text-sm text-muted-foreground mb-4">
                      International development funding for sustainable economic empowerment programs
                    </div>
                    <ul className="text-xs text-left space-y-1">
                      <li>• Mastercard Foundation alignment</li>
                      <li>• Gates Foundation inclusion goals</li>
                      <li>• World Bank IFC partnerships</li>
                    </ul>
                  </div>
                  <div className="text-center p-6 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                    <Heart className="w-8 h-8 text-red-500 mx-auto mb-4" />
                    <div className="font-bold text-lg mb-2">Social Impact</div>
                    <div className="text-sm text-muted-foreground mb-4">
                      Measurable community outcomes with transparent impact tracking and reporting
                    </div>
                    <ul className="text-xs text-left space-y-1">
                      <li>• UN SDG alignment (1, 8, 10)</li>
                      <li>• Women's economic empowerment</li>
                      <li>• Financial inclusion metrics</li>
                    </ul>
                  </div>
                </div>
                
                <div className="text-center">
                  <Badge className="mb-4 bg-purple-100 text-purple-800 px-4 py-2">
                    Institutional Partnership Inquiries
                  </Badge>
                  <div className="space-y-2">
                    <div>
                      <a href="mailto:partnerships@empawa.com" className="text-purple-600 hover:underline font-semibold">
                        partnerships@empawa.com
                      </a>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      For government agencies, foundations, and development organizations
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Impact Vision */}
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold mb-6">Ghana Economic Transformation Vision 2030</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
                <div className="text-center p-6 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                  <div className="text-4xl font-bold text-purple-600 mb-2">10,000+</div>
                  <div className="text-sm text-muted-foreground">Digital jobs created nationwide</div>
                </div>
                <div className="text-center p-6 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                  <div className="text-4xl font-bold text-blue-600 mb-2">2M+</div>
                  <div className="text-sm text-muted-foreground">Youth economically empowered</div>
                </div>
                <div className="text-center p-6 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                  <div className="text-4xl font-bold text-green-600 mb-2">₵40B</div>
                  <div className="text-sm text-muted-foreground">Informal economy digitized & formalized</div>
                </div>
                <div className="text-center p-6 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                  <div className="text-4xl font-bold text-orange-600 mb-2">100%</div>
                  <div className="text-sm text-muted-foreground">Regional coverage (all 16 regions)</div>
                </div>
              </div>
              
              {/* Contact Section */}
              <div className="bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900/20 dark:to-blue-900/20 rounded-lg p-8">
                <h3 className="text-xl font-bold mb-4">Ready to Transform Ghana Together?</h3>
                <p className="text-muted-foreground mb-6">
                  Join our mission to create economic opportunities and empower communities across Ghana.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button 
                    onClick={() => setSelectedPath('business')} 
                    className="bg-blue-500 hover:bg-blue-600 text-white px-8 py-3"
                  >
                    Business Partnership
                  </Button>
                  <Button 
                    onClick={() => setSelectedPath('youth')} 
                    className="bg-green-500 hover:bg-green-600 text-white px-8 py-3"
                  >
                    Youth Program
                  </Button>
                </div>
              </div>
            </div>
          </>
        ) : (
          /* Application Form */
          <Card className="max-w-2xl mx-auto">
            <CardHeader className="text-center">
              <div className={`w-16 h-16 mx-auto mb-4 rounded-xl flex items-center justify-center ${
                selectedPath === 'business' ? 'bg-blue-500' : 'bg-green-500'
              }`}>
                {selectedPath === 'business' ? 
                  <Briefcase className="w-8 h-8 text-white" /> : 
                  <GraduationCap className="w-8 h-8 text-white" />
                }
              </div>
              <CardTitle className="text-xl">
                {selectedPath === 'business' ? 'Business Partnership Application' : 'Youth Program Application'}
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Tell us about yourself and your vision for transforming your community
              </p>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="fullName">Full Name *</Label>
                    <Input 
                      id="fullName"
                      value={formData.fullName}
                      onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                      required
                      data-testid="input-fullname"
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone Number *</Label>
                    <Input 
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      placeholder="+233..."
                      required
                      data-testid="input-phone"
                    />
                  </div>
                </div>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="email">Email Address</Label>
                    <Input 
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      data-testid="input-email"
                    />
                  </div>
                  <div>
                    <Label htmlFor="location">Region/Location *</Label>
                    <Input 
                      id="location"
                      value={formData.location}
                      onChange={(e) => setFormData({...formData, location: e.target.value})}
                      placeholder="e.g., Greater Accra, Ashanti, Northern..."
                      required
                      data-testid="input-location"
                    />
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="experience">
                    {selectedPath === 'business' ? 
                      'Business Experience & Current Operations *' : 
                      'Educational Background & Skills *'
                    }
                  </Label>
                  <Textarea 
                    id="experience"
                    value={formData.experience}
                    onChange={(e) => setFormData({...formData, experience: e.target.value})}
                    placeholder={selectedPath === 'business' ? 
                      'Describe your current business, team size, market reach, and existing operations...' :
                      'Share your education, skills, previous experience, and relevant qualifications...'
                    }
                    required
                    data-testid="textarea-experience"
                  />
                </div>
                
                <div>
                  <Label htmlFor="motivation">Why do you want to become an Empawa Ambassador? *</Label>
                  <Textarea 
                    id="motivation"
                    value={formData.motivation}
                    onChange={(e) => setFormData({...formData, motivation: e.target.value})}
                    placeholder="Share your vision for transforming commerce in your community and how you plan to achieve it..."
                    required
                    data-testid="textarea-motivation"
                  />
                </div>
                
                <div className="flex gap-3 pt-4">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={resetForm}
                    className="flex-1"
                    data-testid="button-back"
                  >
                    Back to Paths
                  </Button>
                  <Button 
                    type="submit" 
                    className={`flex-1 ${
                      selectedPath === 'business' ? 'bg-blue-500 hover:bg-blue-600' : 'bg-green-500 hover:bg-green-600'
                    }`}
                    data-testid="button-submit-application"
                  >
                    Submit Application <FileText className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}