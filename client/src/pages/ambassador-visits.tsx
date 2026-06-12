import { useState, useCallback, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapPin, Camera, Mic, Clock, CheckCircle, AlertCircle, Plus, Upload, WifiOff, Wifi } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface Visit {
  id: string;
  sellerName: string;
  sellerId: number;
  visitType: 'routine' | 'support' | 'problem_resolution' | 'training';
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  location: {
    latitude?: number;
    longitude?: number;
    address?: string;
  };
  notes: string;
  evidence: {
    photos: string[];
    audio?: string;
  };
  duration?: number;
  createdAt: string;
  scheduledAt?: string;
  completedAt?: string;
  syncStatus: 'pending' | 'synced' | 'failed';
}

export default function AmbassadorVisits() {
  const [activeTab, setActiveTab] = useState("today");
  const [showLogVisit, setShowLogVisit] = useState(false);
  const [currentPosition, setCurrentPosition] = useState<GeolocationPosition | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const { toast } = useToast();

  // Network status monitoring
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Get current location
  const getCurrentLocation = useCallback(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCurrentPosition(position);
          toast({
            title: "Location Captured",
            description: "GPS coordinates recorded for visit log.",
          });
        },
        (error) => {
          toast({
            title: "Location Error",
            description: "Unable to get GPS location. You can still log the visit manually.",
            variant: "destructive",
          });
        }
      );
    }
  }, [toast]);

  // Fetch visits
  const { data: visits = [], isLoading } = useQuery<Visit[]>({
    queryKey: ['/api/ambassador/visits'],
    refetchInterval: isOnline ? 30000 : undefined, // Only refetch when online
  });

  // Log visit mutation with offline support
  const logVisitMutation = useMutation({
    mutationFn: async (visitData: Partial<Visit>) => {
      // If offline, store in localStorage for later sync
      if (!isOnline) {
        const pendingVisits = JSON.parse(localStorage.getItem('pendingVisits') || '[]');
        const visitWithId = {
          ...visitData,
          id: `offline_${Date.now()}`,
          syncStatus: 'pending',
          createdAt: new Date().toISOString()
        };
        pendingVisits.push(visitWithId);
        localStorage.setItem('pendingVisits', JSON.stringify(pendingVisits));
        return visitWithId;
      }

      return await apiRequest('/api/ambassador/visits', {
        method: 'POST',
        body: visitData
      });
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/ambassador/visits'] });
      toast({
        title: "Visit Logged",
        description: isOnline ? "Visit has been saved successfully." : "Visit saved offline. Will sync when connection is restored.",
      });
      setShowLogVisit(false);
    }
  });

  // Filter visits
  const filterVisits = (filter: string) => {
    const today = new Date().toDateString();
    const thisWeek = new Date();
    thisWeek.setDate(thisWeek.getDate() - 7);

    switch (filter) {
      case 'today':
        return visits.filter(v => new Date(v.createdAt).toDateString() === today);
      case 'week':
        return visits.filter(v => new Date(v.createdAt) >= thisWeek);
      case 'pending':
        return visits.filter(v => v.syncStatus === 'pending');
      default:
        return visits;
    }
  };


  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const todayVisits = filterVisits('today').length;
  const pendingSync = filterVisits('pending').length;

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Connection Status */}
      <div className={`px-4 py-2 text-center text-sm ${isOnline ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
        <div className="flex items-center justify-center gap-2">
          {isOnline ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
          {isOnline ? 'Online - Syncing enabled' : 'Offline - Data will sync when connection is restored'}
          {pendingSync > 0 && <Badge variant="secondary">{pendingSync} pending</Badge>}
        </div>
      </div>

      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-display font-bold text-gray-900">Field Visits</h1>
            <p className="text-caption text-gray-600 mt-1">Log and track your seller visits with evidence</p>
          </div>
          <Button 
            onClick={() => setShowLogVisit(true)}
            className="flex items-center gap-2"
            data-testid="button-log-visit"
          >
            <Plus className="w-4 h-4" />
            Log Visit
          </Button>
        </div>
      </div>

      {/* Visit Stats */}
      <div className="px-4 py-4">
        <div className="grid grid-cols-2 gap-3 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-caption text-gray-600">Today's Visits</p>
                  <p className="text-title font-bold">{todayVisits}</p>
                </div>
                <MapPin className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-caption text-gray-600">Pending Sync</p>
                  <p className="text-title font-bold">{pendingSync}</p>
                </div>
                <Upload className="w-8 h-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="today">Today</TabsTrigger>
            <TabsTrigger value="week">This Week</TabsTrigger>
            <TabsTrigger value="pending">Pending Sync</TabsTrigger>
          </TabsList>

          <TabsContent value="today" className="mt-4 space-y-3">
            {filterVisits('today').length === 0 ? (
              <Card>
                <CardContent className="flex items-center justify-center py-8">
                  <div className="text-center">
                    <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-title text-gray-600">No visits logged today</p>
                    <p className="text-caption text-gray-500">Start by logging your first visit</p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              filterVisits('today').map((visit) => (
                <VisitCard key={visit.id} visit={visit} />
              ))
            )}
          </TabsContent>

          <TabsContent value="week" className="mt-4 space-y-3">
            {filterVisits('week').map((visit) => (
              <VisitCard key={visit.id} visit={visit} />
            ))}
          </TabsContent>

          <TabsContent value="pending" className="mt-4 space-y-3">
            {filterVisits('pending').length === 0 ? (
              <Card>
                <CardContent className="flex items-center justify-center py-8">
                  <div className="text-center">
                    <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-2" />
                    <p className="text-title text-gray-600">All visits synced</p>
                    <p className="text-caption text-gray-500">No pending uploads</p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              filterVisits('pending').map((visit) => (
                <VisitCard key={visit.id} visit={visit} />
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Log Visit Dialog */}
      {showLogVisit && (
        <LogVisitDialog
          onClose={() => setShowLogVisit(false)}
          onLog={logVisitMutation.mutate}
          isLogging={logVisitMutation.isPending}
          currentPosition={currentPosition}
          onGetLocation={getCurrentLocation}
          isOnline={isOnline}
        />
      )}
    </div>
  );
}

interface VisitCardProps {
  visit: Visit;
}

// Helper functions for VisitCard
const getStatusColor = (status: string) => {
  switch (status) {
    case 'completed': return 'bg-green-100 text-green-800';
    case 'in_progress': return 'bg-blue-100 text-blue-800';
    case 'scheduled': return 'bg-yellow-100 text-yellow-800';
    case 'cancelled': return 'bg-red-100 text-red-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const getSyncStatusIcon = (status: string) => {
  switch (status) {
    case 'synced': return <CheckCircle className="w-4 h-4 text-green-500" />;
    case 'pending': return <Clock className="w-4 h-4 text-yellow-500" />;
    case 'failed': return <AlertCircle className="w-4 h-4 text-red-500" />;
    default: return null;
  }
};

function VisitCard({ visit }: VisitCardProps) {
  return (
    <Card className={`${visit.syncStatus === 'pending' ? 'border-l-4 border-l-yellow-500' : ''}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="text-title font-medium">{visit.sellerName}</p>
            <p className="text-caption text-gray-600 capitalize">{visit.visitType.replace('_', ' ')}</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={getStatusColor(visit.status)}>
              {visit.status}
            </Badge>
            {getSyncStatusIcon(visit.syncStatus)}
          </div>
        </div>

        <div className="space-y-2 mb-3">
          {visit.location.address && (
            <div className="flex items-center gap-2 text-caption text-gray-600">
              <MapPin className="w-4 h-4" />
              <span>{visit.location.address}</span>
            </div>
          )}
          
          <div className="flex items-center gap-2 text-caption text-gray-600">
            <Clock className="w-4 h-4" />
            <span>{new Date(visit.createdAt).toLocaleString()}</span>
          </div>

          {visit.evidence.photos.length > 0 && (
            <div className="flex items-center gap-2 text-caption text-gray-600">
              <Camera className="w-4 h-4" />
              <span>{visit.evidence.photos.length} photo(s)</span>
            </div>
          )}

          {visit.evidence.audio && (
            <div className="flex items-center gap-2 text-caption text-gray-600">
              <Mic className="w-4 h-4" />
              <span>Audio note recorded</span>
            </div>
          )}
        </div>

        {visit.notes && (
          <div className="bg-gray-50 p-3 rounded-lg">
            <p className="text-caption text-gray-700">{visit.notes}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface LogVisitDialogProps {
  onClose: () => void;
  onLog: (visitData: Partial<Visit>) => void;
  isLogging: boolean;
  currentPosition: GeolocationPosition | null;
  onGetLocation: () => void;
  isOnline: boolean;
}

function LogVisitDialog({ onClose, onLog, isLogging, currentPosition, onGetLocation, isOnline }: LogVisitDialogProps) {
  const [formData, setFormData] = useState({
    sellerName: '',
    sellerId: 0,
    visitType: 'routine' as 'routine' | 'support' | 'problem_resolution' | 'training',
    notes: '',
    address: '',
    photos: [] as string[],
    audio: ''
  });

  const { data: sellers = [] } = useQuery({
    queryKey: ['/api/ambassador/sellers'],
    enabled: isOnline
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const visitData: Partial<Visit> = {
      sellerName: formData.sellerName,
      sellerId: formData.sellerId,
      visitType: formData.visitType,
      status: 'completed',
      location: {
        latitude: currentPosition?.coords.latitude,
        longitude: currentPosition?.coords.longitude,
        address: formData.address
      },
      notes: formData.notes,
      evidence: {
        photos: formData.photos,
        audio: formData.audio
      },
      syncStatus: isOnline ? 'synced' : 'pending'
    };

    onLog(visitData);
  };

  const handlePhotoCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      // In a real app, you'd upload these files or convert to base64
      const photoUrls = Array.from(files).map(file => URL.createObjectURL(file));
      setFormData({ ...formData, photos: [...formData.photos, ...photoUrls] });
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            Log Field Visit
            {!isOnline && <Badge variant="secondary">Offline Mode</Badge>}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="seller">Seller *</Label>
            <Select 
              value={formData.sellerId.toString()} 
              onValueChange={(value) => {
                const seller = (sellers as any[])?.find((s: any) => s.id.toString() === value);
                setFormData({ 
                  ...formData, 
                  sellerId: parseInt(value),
                  sellerName: seller?.name || ''
                });
              }}
            >
              <SelectTrigger data-testid="select-seller">
                <SelectValue placeholder="Select seller" />
              </SelectTrigger>
              <SelectContent>
                {(sellers as any[])?.map((seller: any) => (
                  <SelectItem key={seller.id} value={seller.id.toString()}>
                    {seller.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="visitType">Visit Type *</Label>
            <Select value={formData.visitType} onValueChange={(value: any) => setFormData({ ...formData, visitType: value })}>
              <SelectTrigger data-testid="select-visit-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="routine">Routine Check</SelectItem>
                <SelectItem value="support">Support Visit</SelectItem>
                <SelectItem value="problem_resolution">Problem Resolution</SelectItem>
                <SelectItem value="training">Training Session</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Location</Label>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={onGetLocation}
                className="flex items-center gap-2"
                data-testid="button-get-location"
              >
                <MapPin className="w-4 h-4" />
                {currentPosition ? 'Location Captured' : 'Get GPS'}
              </Button>
              {currentPosition && (
                <div className="text-xs text-green-600 flex items-center">
                  ✓ GPS: {currentPosition.coords.latitude.toFixed(4)}, {currentPosition.coords.longitude.toFixed(4)}
                </div>
              )}
            </div>
            <Input
              placeholder="Enter address manually"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="mt-2"
              data-testid="input-address"
            />
          </div>

          <div>
            <Label>Evidence</Label>
            <div className="space-y-2">
              <div>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  capture="environment"
                  onChange={handlePhotoCapture}
                  className="hidden"
                  id="photo-capture"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => document.getElementById('photo-capture')?.click()}
                  className="w-full flex items-center gap-2"
                  data-testid="button-capture-photos"
                >
                  <Camera className="w-4 h-4" />
                  Take Photos ({formData.photos.length})
                </Button>
              </div>
              
              {formData.photos.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {formData.photos.map((photo, index) => (
                    <div key={index} className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                      <img src={photo} alt={`Photo ${index + 1}`} className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="notes">Visit Notes *</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={4}
              placeholder="Describe what you discussed, observed, or accomplished during this visit..."
              required
              data-testid="textarea-visit-notes"
            />
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={isLogging || !formData.sellerName || !formData.notes} 
              className="flex-1"
              data-testid="button-log-visit"
            >
              {isLogging ? "Logging..." : isOnline ? "Log Visit" : "Save Offline"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}