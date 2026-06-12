import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { z } from 'zod';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { 
  ArrowLeft, 
  MapPin, 
  Smartphone, 
  CheckCircle, 
  Clock,
  DollarSign,
  AlertCircle
} from 'lucide-react';

const collectorApplicationSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().regex(/^\+233[0-9]{9}$/, 'Please enter a valid Ghana phone number (+233XXXXXXXXX)'),
  preferredMarkets: z.array(z.string()).min(1, 'Select at least one market'),
  availability: z.enum(['mornings', 'afternoons', 'evenings', 'flexible'], {
    required_error: 'Please select your availability'
  }),
  hasSmartphone: z.boolean(),
  canTravelToMarkets: z.boolean(),
  agreedToTerms: z.boolean().refine(val => val === true, 'You must agree to the terms')
});

type CollectorApplication = z.infer<typeof collectorApplicationSchema>;

const ghanaMarkets = [
  'Makola Market (Accra)',
  'Kaneshie Market (Accra)',
  'Madina Market (Accra)',
  'Tema Community 1 Market',
  'Kejetia Market (Kumasi)',
  'Central Market (Kumasi)',
  'Tamale Central Market',
  'Ho Central Market',
  'Cape Coast Market',
  'Takoradi Market Circle',
  'Sunyani Market',
  'Wa Market'
];

export default function CollectorApply() {
  const [step, setStep] = useState(1);
  const [showEarningsCalculator, setShowEarningsCalculator] = useState(true);
  const { toast } = useToast();
  
  const form = useForm<CollectorApplication>({
    resolver: zodResolver(collectorApplicationSchema),
    defaultValues: {
      name: '',
      phone: '',
      preferredMarkets: [],
      hasSmartphone: true,
      canTravelToMarkets: true,
      agreedToTerms: false
    }
  });

  const applicationMutation = useMutation({
    mutationFn: (data: CollectorApplication) =>
      apiRequest('/api/collectors/apply', 'POST', data),
    onSuccess: () => {
      setStep(4); // Success step
      toast({
        title: 'Application Submitted!',
        description: 'We\'ll review your application within 24 hours.'
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Application Failed',
        description: error.message || 'Please try again',
        variant: 'destructive'
      });
    }
  });

  const onSubmit = (data: CollectorApplication) => {
    applicationMutation.mutate(data);
  };

  const nextStep = () => {
    if (step === 1) {
      form.trigger(['name', 'phone']).then(isValid => {
        if (isValid) setStep(2);
      });
    } else if (step === 2) {
      form.trigger(['preferredMarkets', 'availability']).then(isValid => {
        if (isValid) setStep(3);
      });
    }
  };

  if (step === 4) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
        <Card className="max-w-md w-full" data-testid="card-application-success">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <CardTitle className="text-2xl text-green-600">Application Submitted!</CardTitle>
            <CardDescription>
              We'll review your application within 24 hours and send you a WhatsApp message.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert>
              <Clock className="h-4 w-4" />
              <AlertDescription>
                <strong>Next Steps:</strong>
                <br />• Check WhatsApp for approval message
                <br />• Complete 5-minute training
                <br />• Start earning immediately
              </AlertDescription>
            </Alert>
            <div className="flex flex-col gap-2">
              <Link href="/price-check-hub">
                <Button className="w-full" data-testid="button-explore-tasks">
                  Explore Available Tasks
                </Button>
              </Link>
              <Link href="/">
                <Button variant="outline" className="w-full" data-testid="button-back-home">
                  Back to Home
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="max-w-2xl mx-auto">
        {/* Uber-style Header */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <Link href="/collector-info">
              <Button variant="ghost" size="sm" data-testid="button-back">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            </Link>
            <div className="bg-red-100 text-red-600 text-xs px-2 py-1 rounded-full font-semibold">
              HIGH DEMAND
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
            Start collecting in Accra
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Collectors here earned GH₵280 last week • {step === 1 ? 'Enter your info to start' : step === 2 ? 'Choose your markets' : 'Review and start earning'}
          </p>
        </div>

        {/* Uber-style Real-time Earnings Calculator */}
        {showEarningsCalculator && step === 1 && (
          <Card className="mb-6 bg-gradient-to-r from-blue-50 to-green-50 dark:from-blue-900/20 dark:to-green-900/20 border-blue-200 dark:border-blue-800">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-900 dark:text-white">Your potential earnings</h3>
                <button onClick={() => setShowEarningsCalculator(false)} className="text-gray-400 hover:text-gray-600">
                  ×
                </button>
              </div>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-green-600">GH₵8</div>
                  <div className="text-xs text-gray-600">per report</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-blue-600">GH₵40</div>
                  <div className="text-xs text-gray-600">daily potential</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-purple-600">GH₵280</div>
                  <div className="text-xs text-gray-600">weekly potential</div>
                </div>
              </div>
              <div className="text-xs text-gray-500 text-center mt-2">
                Based on current demand in Accra • Updates in real-time
              </div>
            </CardContent>
          </Card>
        )}

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-8">
          <div 
            className="bg-purple-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <Card data-testid={`card-step-${step}`}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {step === 1 && (
                    <>
                      <Smartphone className="w-5 h-5" />
                      Personal Information
                    </>
                  )}
                  {step === 2 && (
                    <>
                      <MapPin className="w-5 h-5" />
                      Market Preferences
                    </>
                  )}
                  {step === 3 && (
                    <>
                      <CheckCircle className="w-5 h-5" />
                      Review & Submit
                    </>
                  )}
                </CardTitle>
                <CardDescription>
                  {step === 1 && 'Tell us about yourself'}
                  {step === 2 && 'Choose your preferred markets and schedule'}
                  {step === 3 && 'Confirm your application details'}
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-6">
                {step === 1 && (
                  <>
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="Enter your full name" data-testid="input-name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone Number</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="+233501234567" data-testid="input-phone" />
                          </FormControl>
                          <FormDescription>
                            We'll use this for WhatsApp updates and Mobile Money payments
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="space-y-4">
                      <FormField
                        control={form.control}
                        name="hasSmartphone"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                data-testid="checkbox-smartphone"
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel>I have a smartphone</FormLabel>
                              <FormDescription>
                                Required for photo verification and GPS tracking
                              </FormDescription>
                            </div>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="canTravelToMarkets"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                data-testid="checkbox-travel"
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel>I can travel to local markets</FormLabel>
                              <FormDescription>
                                You'll need to visit markets to collect accurate prices
                              </FormDescription>
                            </div>
                          </FormItem>
                        )}
                      />
                    </div>
                  </>
                )}

                {step === 2 && (
                  <>
                    <FormField
                      control={form.control}
                      name="preferredMarkets"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Preferred Markets</FormLabel>
                          <FormDescription className="mb-3">
                            Select markets you can easily visit (choose at least 1)
                          </FormDescription>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {ghanaMarkets.map((market) => (
                              <div key={market} className="flex items-center space-x-2">
                                <Checkbox
                                  id={market}
                                  checked={field.value?.includes(market)}
                                  onCheckedChange={(checked) => {
                                    if (checked) {
                                      field.onChange([...field.value, market]);
                                    } else {
                                      field.onChange(field.value.filter((m) => m !== market));
                                    }
                                  }}
                                  data-testid={`checkbox-market-${market}`}
                                />
                                <label
                                  htmlFor={market}
                                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                >
                                  {market}
                                </label>
                              </div>
                            ))}
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="availability"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>When can you collect prices?</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-availability">
                                <SelectValue placeholder="Select your preferred time" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="mornings">Mornings (6AM - 12PM)</SelectItem>
                              <SelectItem value="afternoons">Afternoons (12PM - 6PM)</SelectItem>
                              <SelectItem value="evenings">Evenings (6PM - 8PM)</SelectItem>
                              <SelectItem value="flexible">Flexible - Anytime</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormDescription>
                            Markets are usually most active in mornings and afternoons
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </>
                )}

                {step === 3 && (
                  <>
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 space-y-3">
                      <h4 className="font-semibold text-gray-900 dark:text-white">Application Summary</h4>
                      
                      <div className="space-y-2 text-sm">
                        <div>
                          <span className="text-gray-600 dark:text-gray-300">Name: </span>
                          <span className="font-medium">{form.getValues('name')}</span>
                        </div>
                        <div>
                          <span className="text-gray-600 dark:text-gray-300">Phone: </span>
                          <span className="font-medium">{form.getValues('phone')}</span>
                        </div>
                        <div>
                          <span className="text-gray-600 dark:text-gray-300">Markets: </span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {form.getValues('preferredMarkets').map(market => (
                              <Badge key={market} variant="secondary" className="text-xs">
                                {market}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div>
                          <span className="text-gray-600 dark:text-gray-300">Availability: </span>
                          <span className="font-medium capitalize">{form.getValues('availability')}</span>
                        </div>
                      </div>
                    </div>

                    <Alert>
                      <DollarSign className="h-4 w-4" />
                      <AlertDescription>
                        <strong>Expected Earnings:</strong> Based on your selected markets, 
                        you could earn <strong>GH₵150-350 per week</strong> with regular participation.
                      </AlertDescription>
                    </Alert>

                    <FormField
                      control={form.control}
                      name="agreedToTerms"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="checkbox-terms"
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel>
                              I agree to the Collector Terms and Conditions
                            </FormLabel>
                            <FormDescription>
                              Including data accuracy requirements, payment terms, and code of conduct
                            </FormDescription>
                          </div>
                        </FormItem>
                      )}
                    />
                  </>
                )}

                <div className="flex justify-between pt-4">
                  {step > 1 && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setStep(step - 1)}
                      data-testid="button-previous"
                    >
                      Previous
                    </Button>
                  )}
                  
                  {step < 3 ? (
                    <Button
                      type="button"
                      onClick={nextStep}
                      className={step === 1 ? 'ml-auto' : ''}
                      data-testid="button-next"
                    >
                      Next
                    </Button>
                  ) : (
                    <Button
                      type="submit"
                      disabled={applicationMutation.isPending}
                      className="ml-auto"
                      data-testid="button-submit"
                    >
                      {applicationMutation.isPending ? 'Submitting...' : 'Submit Application'}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </form>
        </Form>
      </div>
    </div>
  );
}