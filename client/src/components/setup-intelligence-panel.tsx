import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  Lightbulb, 
  TrendingUp, 
  Target, 
  Users,
  Clock,
  CheckCircle,
  ArrowRight,
  Zap
} from "lucide-react";
import { useSetupIntelligence, useBackgroundProcessing } from "@/hooks/use-setup-intelligence";

interface SetupIntelligencePanelProps {
  setupState: any;
  onRecommendationClick?: (recommendationId: string) => void;
}

export function SetupIntelligencePanel({ setupState, onRecommendationClick }: SetupIntelligencePanelProps) {
  const intelligence = useSetupIntelligence(setupState);
  useBackgroundProcessing(setupState);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-500';
      case 'medium': return 'bg-yellow-500'; 
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'high': return <Zap className="w-4 h-4" />;
      case 'medium': return <TrendingUp className="w-4 h-4" />;
      case 'low': return <Lightbulb className="w-4 h-4" />;
      default: return <Target className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-4">
      
      {/* Success Prediction Card */}
      <Card className="bg-gradient-to-r from-purple-900/50 to-blue-900/50 border border-purple-800" data-testid="setup-intelligence-card">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center space-x-2 text-white text-lg" data-testid="setup-intelligence-title">
            <Target className="w-5 h-5 text-purple-400" />
            <span>Setup Intelligence</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          
          {/* Success Probability */}
          <div className="flex items-center justify-between">
            <div>
              <div className="text-white font-semibold">Success Probability</div>
              <div className="text-gray-300 text-sm">Based on Ghana SME patterns</div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-green-400" data-testid="success-probability">{intelligence.successProbability}%</div>
              <div className="text-xs text-gray-400">Likely to succeed</div>
            </div>
          </div>
          
          <Progress value={intelligence.successProbability} className="h-2" data-testid="success-probability-bar" />
          
          {/* Completion Prediction */}
          <div className="flex items-center justify-between pt-2 border-t border-purple-700/30">
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-blue-400" />
              <span className="text-white text-sm">Estimated completion</span>
            </div>
            <span className="text-blue-400 font-semibold" data-testid="completion-prediction">
              {intelligence.completionPrediction} days
            </span>
          </div>
          
        </CardContent>
      </Card>

      {/* Next Best Action */}
      <Card className="bg-gray-900 border border-gray-800" data-testid="next-best-action-card">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-white font-medium" data-testid="next-action-title">Next Best Action</div>
                <div className="text-gray-400 text-sm" data-testid="next-action-description">{intelligence.nextBestAction}</div>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-gray-500" />
          </div>
        </CardContent>
      </Card>

      {/* Smart Recommendations */}
      {intelligence.recommendations.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-white font-semibold flex items-center space-x-2" data-testid="recommendations-title">
            <Lightbulb className="w-4 h-4 text-yellow-400" />
            <span>Smart Recommendations</span>
          </h4>
          
          {intelligence.recommendations.slice(0, 3).map((rec) => (
            <Card key={rec.id} className="bg-gray-900 border border-gray-800 hover:bg-gray-800/50 transition-colors" data-testid={`recommendation-card-${rec.id}`}>
              <CardContent className="p-3">
                <div className="flex items-start justify-between space-x-3">
                  <div className="flex items-start space-x-2">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center ${getPriorityColor(rec.priority)}`} data-testid={`recommendation-priority-${rec.id}`}>
                      {getPriorityIcon(rec.priority)}
                    </div>
                    <div className="flex-1">
                      <div className="text-white font-medium text-sm" data-testid={`recommendation-title-${rec.id}`}>{rec.title}</div>
                      <div className="text-gray-400 text-xs mt-1" data-testid={`recommendation-description-${rec.id}`}>{rec.description}</div>
                      <div className="flex items-center space-x-2 mt-2">
                        <Badge variant="outline" className="text-xs border-gray-600 text-gray-400" data-testid={`recommendation-impact-${rec.id}`}>
                          {rec.impact}
                        </Badge>
                        {rec.actionable && (
                          <Badge className="bg-green-600 text-white text-xs" data-testid={`recommendation-actionable-${rec.id}`}>
                            Actionable
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  {rec.actionable && onRecommendationClick && (
                    <Button 
                      size="sm" 
                      variant="ghost"
                      className="text-blue-400 hover:text-blue-300 hover:bg-blue-900/20"
                      onClick={() => onRecommendationClick(rec.id)}
                      data-testid={`apply-recommendation-${rec.id}`}
                    >
                      Apply
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Peer Comparison */}
      <Card className="bg-gray-900 border border-gray-800" data-testid="peer-comparison-card">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center space-x-2 text-white text-sm" data-testid="peer-comparison-title">
            <Users className="w-4 h-4 text-gray-400" />
            <span>Peer Comparison</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-gray-400 text-sm" data-testid="peer-progress-label">Your progress</span>
            <span className="text-white font-medium" data-testid="peer-progress">{Math.round(intelligence.peerComparison.yourProgress)}%</span>
          </div>
          
          <Progress value={intelligence.peerComparison.yourProgress} className="h-2" data-testid="peer-progress-bar" />
          
          <div className="text-xs text-gray-500 pt-1" data-testid="peer-suggestion">
            {intelligence.peerComparison.suggestion}
          </div>
          
          <div className="text-xs text-gray-600 pt-2 border-t border-gray-700" data-testid="peer-average-time">
            Ghana SME average: {intelligence.peerComparison.averageCompletionTime} days to complete setup
          </div>
        </CardContent>
      </Card>

    </div>
  );
}