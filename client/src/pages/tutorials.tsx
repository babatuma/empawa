import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { BookOpen, Clock, CheckCircle2, Play, Users, Smartphone, CreditCard, Building2, Package } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import type { Tutorial, UserTutorialProgress } from "@shared/schema";

const tutorialIcons: Record<string, any> = {
  onboarding: BookOpen,
  mobile_money: CreditCard,
  ambassador: Users,
  product_listing: Building2,
  customer_service: Smartphone,
  feature: Package,
  safety: CheckCircle2,
};

const tutorialColors: Record<string, string> = {
  onboarding: "bg-blue-500",
  mobile_money: "bg-green-500", 
  ambassador: "bg-purple-500",
  product_listing: "bg-orange-500",
  customer_service: "bg-pink-500",
  feature: "bg-indigo-500",
  safety: "bg-red-500",
};

const TutorialCard = ({ tutorial, progress, onStart }: {
  tutorial: Tutorial;
  progress?: UserTutorialProgress;
  onStart: (tutorialId: number) => void;
}) => {
  const Icon = tutorialIcons[tutorial.type] || BookOpen;
  const colorClass = tutorialColors[tutorial.type] || "bg-gray-500";
  
  const steps = Array.isArray(tutorial.steps) ? tutorial.steps : [];
  const completedSteps = Array.isArray(progress?.completedSteps) ? progress.completedSteps : [];
  const progressPercent = progress 
    ? (completedSteps.length / steps.length) * 100 
    : 0;
  
  const isCompleted = progress?.status === 'completed';
  const isInProgress = progress?.status === 'in_progress';

  return (
    <Card className="relative overflow-hidden" data-testid={`card-tutorial-${tutorial.id}`}>
      <div className={`absolute top-0 left-0 w-1 h-full ${colorClass}`} />
      
      <CardHeader>
        <div className="flex items-start gap-3">
          <div className={`p-2 rounded-lg ${colorClass} text-white flex-shrink-0`}>
            <Icon size={20} />
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <CardTitle className="text-base leading-tight" data-testid={`text-tutorial-title-${tutorial.id}`}>
                {tutorial.title}
              </CardTitle>
              
              <div className="flex items-center gap-2 flex-shrink-0">
                <Badge 
                  variant="secondary" 
                  className="text-xs"
                  data-testid={`badge-tutorial-role-${tutorial.id}`}
                >
                  {tutorial.targetRole}
                </Badge>
                
                {isCompleted && (
                  <CheckCircle2 size={16} className="text-green-500" data-testid={`icon-completed-${tutorial.id}`} />
                )}
              </div>
            </div>
            
            <CardDescription className="text-sm mt-1" data-testid={`text-tutorial-description-${tutorial.id}`}>
              {tutorial.description}
            </CardDescription>
          </div>
        </div>
        
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Clock size={14} />
            <span data-testid={`text-duration-${tutorial.id}`}>{tutorial.estimatedDuration} min</span>
          </div>
          
          <div className="flex items-center gap-1">
            <BookOpen size={14} />
            <span data-testid={`text-steps-${tutorial.id}`}>{Array.isArray(tutorial.steps) ? tutorial.steps.length : 0} steps</span>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        {progress && (
          <div className="mb-4">
            <div className="flex justify-between text-sm mb-2">
              <span data-testid={`text-progress-label-${tutorial.id}`}>Progress</span>
              <span data-testid={`text-progress-percent-${tutorial.id}`}>{Math.round(progressPercent)}%</span>
            </div>
            <Progress value={progressPercent} className="h-2" data-testid={`progress-bar-${tutorial.id}`} />
          </div>
        )}
        
        <div className="flex gap-2">
          <Button
            onClick={() => onStart(tutorial.id)}
            className="flex-1"
            variant={isCompleted ? "outline" : "default"}
            size="sm"
            data-testid={`button-start-tutorial-${tutorial.id}`}
          >
            <Play size={16} className="mr-2" />
            {isCompleted ? "Review" : isInProgress ? "Continue" : "Start"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default function TutorialsPage() {
  const [selectedRole, setSelectedRole] = useState<string>('seller');
  const [selectedTutorial, setSelectedTutorial] = useState<Tutorial | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Fetch tutorials based on selected role
  const { data: tutorials, isLoading } = useQuery({
    queryKey: ['/api/tutorials', selectedRole],
    queryFn: async () => {
      const response = await fetch(`/api/tutorials?role=${selectedRole}`);
      return await response.json();
    },
  });

  // Fetch user progress for tutorials
  const { data: progress } = useQuery({
    queryKey: ['/api/users/tutorials/progress'],
    queryFn: async () => {
      const response = await fetch('/api/users/tutorials/progress');
      return await response.json();
    },
  });

  // Start tutorial mutation
  const startTutorialMutation = useMutation({
    mutationFn: async (tutorialId: number) => {
      const response = await fetch(`/api/tutorials/${tutorialId}/progress`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'in_progress', currentStep: 0 })
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users/tutorials/progress'] });
      toast({ title: "Tutorial started!", description: "Let's get you learning." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to start tutorial", variant: "destructive" });
    }
  });

  // Update progress mutation
  const updateProgressMutation = useMutation({
    mutationFn: async ({ progressId, data }: { progressId: number; data: any }) => {
      const response = await fetch(`/api/tutorials/progress/${progressId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users/tutorials/progress'] });
    }
  });

  const handleStartTutorial = (tutorialId: number) => {
    const tutorial = Array.isArray(tutorials) ? tutorials.find((t: any) => t.id === tutorialId) : null;
    if (!tutorial) return;

    const progressArray = Array.isArray(progress) ? progress : [];
    const existingProgress = progressArray.find(p => p.tutorialId === tutorialId);
    
    if (existingProgress) {
      // Continue existing tutorial
      setSelectedTutorial(tutorial);
      setCurrentStep(existingProgress.currentStep || 0);
    } else {
      // Start new tutorial
      startTutorialMutation.mutate(tutorialId);
      setSelectedTutorial(tutorial);
      setCurrentStep(0);
    }
  };

  const handleStepComplete = () => {
    if (!selectedTutorial) return;
    
    const progressArray = Array.isArray(progress) ? progress : [];
    const existingProgress = progressArray.find(p => p.tutorialId === selectedTutorial.id);
    if (!existingProgress) return;

    const steps = Array.isArray(selectedTutorial.steps) ? selectedTutorial.steps : [];
    const nextStep = currentStep + 1;
    const isComplete = nextStep >= steps.length;
    
    const existingCompletedSteps = Array.isArray(existingProgress.completedSteps) ? existingProgress.completedSteps : [];
    const completedSteps = [...existingCompletedSteps];
    if (!completedSteps.includes(currentStep)) {
      completedSteps.push(currentStep);
    }

    const stepDuration = steps[currentStep]?.duration || 0;
    const updateData = {
      currentStep: isComplete ? steps.length - 1 : nextStep,
      completedSteps,
      status: isComplete ? 'completed' : 'in_progress',
      timeSpent: (existingProgress.timeSpent || 0) + stepDuration
    };

    updateProgressMutation.mutate({
      progressId: existingProgress.id,
      data: updateData
    });

    if (isComplete) {
      toast({ 
        title: "Tutorial completed! 🎉", 
        description: `You've mastered "${selectedTutorial.title}"` 
      });
      setSelectedTutorial(null);
    } else {
      setCurrentStep(nextStep);
    }
  };

  const progressMap = new Map(Array.isArray(progress) ? progress.map(p => [p.tutorialId, p]) : []);

  if (isLoading) {
    return (
      <div className="container mx-auto p-4">
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading tutorials...</p>
        </div>
      </div>
    );
  }

  // Tutorial player view
  if (selectedTutorial) {
    const steps = Array.isArray(selectedTutorial.steps) ? selectedTutorial.steps : [];
    const currentStepData = steps[currentStep];
    const progressPercent = ((currentStep + 1) / steps.length) * 100;

    return (
      <div className="container mx-auto p-4 max-w-3xl">
        <div className="mb-4">
          <Button 
            variant="ghost" 
            onClick={() => setSelectedTutorial(null)}
            data-testid="button-back-to-tutorials"
          >
            ← Back to Tutorials
          </Button>
        </div>

        <Card data-testid={`card-tutorial-player-${selectedTutorial.id}`}>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${tutorialColors[selectedTutorial.type] || 'bg-gray-500'} text-white`}>
                {tutorialIcons[selectedTutorial.type] && 
                  (() => {
                    const IconComponent = tutorialIcons[selectedTutorial.type];
                    return <IconComponent size={20} />;
                  })()
                }
              </div>
              <div>
                <CardTitle data-testid="text-current-tutorial-title">{selectedTutorial.title}</CardTitle>
                <CardDescription data-testid="text-current-step">
                  Step {currentStep + 1} of {steps.length}: {currentStepData?.title || 'Loading...'}
                </CardDescription>
              </div>
            </div>
            
            <Progress value={progressPercent} className="mt-4" data-testid="progress-tutorial-completion" />
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="text-center">
              <h3 className="text-xl font-semibold mb-3" data-testid="text-step-title">
                {currentStepData?.title || 'Loading...'}
              </h3>
              <div 
                className="text-muted-foreground leading-relaxed max-w-2xl mx-auto"
                data-testid="text-step-content"
              >
                {currentStepData?.content || 'Loading content...'}
              </div>
            </div>

            {currentStepData?.action === 'interactive' && (
              <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                <p className="text-sm text-blue-700 dark:text-blue-300 mb-2">
                  📱 <strong>Try it now:</strong>
                </p>
                <p className="text-sm text-blue-600 dark:text-blue-400">
                  {(currentStepData as any)?.target === 'profile_setup' && "Go to your profile and add a photo and business details"}
                  {(currentStepData as any)?.target === 'create_product' && "Try adding a product with photos and description"}
                  {(currentStepData as any)?.target === 'payment_setup' && "Set up your mobile money in Settings > Payments"}
                  {(currentStepData as any)?.target === 'verify_momo' && "Complete mobile money verification"}
                </p>
              </div>
            )}

            {currentStepData?.action === 'demo' && (
              <div className="bg-green-50 dark:bg-green-950 p-4 rounded-lg border border-green-200 dark:border-green-800">
                <p className="text-sm text-green-700 dark:text-green-300 mb-2">
                  👀 <strong>Watch this demo:</strong>
                </p>
                <p className="text-sm text-green-600 dark:text-green-400">
                  {(currentStepData as any)?.demo === 'payment_flow' && "See how customers pay you through mobile money"}
                </p>
              </div>
            )}

            <div className="flex justify-between items-center pt-4">
              <div className="text-sm text-muted-foreground" data-testid="text-step-progress">
                {currentStep + 1} / {Array.isArray(selectedTutorial.steps) ? selectedTutorial.steps.length : 0} steps
              </div>
              
              <div className="flex gap-2">
                {currentStep > 0 && (
                  <Button 
                    variant="outline" 
                    onClick={() => setCurrentStep(currentStep - 1)}
                    data-testid="button-previous-step"
                  >
                    Previous
                  </Button>
                )}
                
                <Button 
                  onClick={handleStepComplete}
                  disabled={updateProgressMutation.isPending}
                  data-testid="button-complete-step"
                >
                  {updateProgressMutation.isPending ? "Processing..." : 
                   currentStep === steps.length - 1 ? "Complete Tutorial" : "Next Step"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 max-w-6xl pb-32">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-2" data-testid="heading-tutorials">Training & Tutorials</h1>
        <p className="text-muted-foreground" data-testid="text-tutorials-description">
          Learn how to use Empawa effectively and grow your business
        </p>
      </div>

      {/* Role filter */}
      <div className="mb-6">
        <div className="flex flex-wrap gap-2">
          {['seller', 'buyer', 'ambassador'].map((role) => (
            <Button
              key={role}
              variant={selectedRole === role ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedRole(role)}
              data-testid={`button-filter-${role}`}
            >
              {role.charAt(0).toUpperCase() + role.slice(1)} Tutorials
            </Button>
          ))}
        </div>
      </div>

      <Separator className="mb-6" />

      {/* Tutorial grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Array.isArray(tutorials) ? tutorials.map((tutorial) => (
          <TutorialCard
            key={tutorial.id}
            tutorial={tutorial}
            progress={progressMap.get(tutorial.id)}
            onStart={handleStartTutorial}
          />
        )) : null}
      </div>

      {Array.isArray(tutorials) && tutorials.length === 0 && (
        <div className="text-center py-12">
          <BookOpen size={48} className="mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2" data-testid="text-no-tutorials">
            No tutorials available
          </h3>
          <p className="text-muted-foreground" data-testid="text-no-tutorials-message">
            No tutorials found for {selectedRole}s. Check back later!
          </p>
        </div>
      )}
    </div>
  );
}