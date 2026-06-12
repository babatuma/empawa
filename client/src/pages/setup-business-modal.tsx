import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useState } from "react";

const BUSINESS_TYPES = [
  { value: 'restaurant', label: 'Restaurant/Chop Bar', icon: '🍽️' },
  { value: 'retail', label: 'Retail Shop', icon: '🏪' },
  { value: 'market_vendor', label: 'Market Vendor', icon: '🛒' },
  { value: 'services', label: 'Services', icon: '🔧' }
];

const GHANA_REGIONS = [
  'Greater Accra', 'Ashanti', 'Western', 'Central', 'Eastern',
  'Northern', 'Volta', 'Upper East', 'Upper West', 'Brong-Ahafo'
];

interface BusinessIdentityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: any) => void;
  initialData?: {
    name: string;
    type: string;
    location: string;
    region?: string;
    description: string;
  };
}

export function BusinessIdentityModal({ isOpen, onClose, onSave, initialData }: BusinessIdentityModalProps) {
  const [form, setForm] = useState({
    name: initialData?.name || '',
    type: initialData?.type || 'retail',
    location: initialData?.location || '',
    region: initialData?.region || 'Greater Accra',
    description: initialData?.description || ''
  });

  const handleSubmit = () => {
    if (!form.name || !form.location) {
      return;
    }
    onSave(form);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] bg-gray-900 text-white">
        <DialogHeader>
          <DialogTitle className="text-white">Business Identity</DialogTitle>
          <DialogDescription className="text-gray-400">
            Tell customers who you are and build trust
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-white">Business Name</Label>
            <Input
              id="name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., Afia's Kitchen"
              className="bg-gray-800 border-gray-700 text-white"
              data-testid="input-business-name-modal"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="type" className="text-white">Business Type</Label>
            <Select value={form.type} onValueChange={(value) => setForm({ ...form, type: value })}>
              <SelectTrigger className="bg-gray-800 border-gray-700 text-white" data-testid="select-business-type-modal">
                <SelectValue placeholder="Select business type" />
              </SelectTrigger>
              <SelectContent>
                {BUSINESS_TYPES.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    <div className="flex items-center space-x-2">
                      <span>{type.icon}</span>
                      <span>{type.label}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="location" className="text-white">Location</Label>
            <Input
              id="location"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="e.g., Makola Market, Accra"
              className="bg-gray-800 border-gray-700 text-white"
              data-testid="input-location-modal"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="region" className="text-white">Region</Label>
            <Select value={form.region} onValueChange={(value) => setForm({ ...form, region: value })}>
              <SelectTrigger className="bg-gray-800 border-gray-700 text-white" data-testid="select-region-modal">
                <SelectValue placeholder="Select region" />
              </SelectTrigger>
              <SelectContent>
                {GHANA_REGIONS.map((region) => (
                  <SelectItem key={region} value={region}>{region}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description" className="text-white">Business Description (Optional)</Label>
            <Textarea
              id="description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="What makes your business special?"
              className="bg-gray-800 border-gray-700 text-white"
              rows={3}
              data-testid="textarea-description-modal"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} className="border-gray-600 text-gray-400 hover:bg-gray-800" data-testid="button-cancel-business-identity">
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit} 
            className="bg-green-500 hover:bg-green-600 text-white"
            disabled={!form.name || !form.location}
            data-testid="button-save-business-identity"
          >
            Save Business Info
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function PaymentsModal({ isOpen, onClose, onSave, initialData }: any) {
  const [form, setForm] = useState({
    phoneNumber: initialData?.phoneNumber || '',
    momoProvider: initialData?.momoProvider || 'mtn'
  });

  const MOMO_PROVIDERS = [
    { value: 'mtn', label: 'MTN Mobile Money', icon: '📱' },
    { value: 'vodafone', label: 'Vodafone Cash', icon: '📱' },
    { value: 'airteltigo', label: 'AirtelTigo Money', icon: '📱' }
  ];

  const handleSubmit = () => {
    if (!form.phoneNumber) {
      return;
    }
    onSave(form);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] bg-gray-900 text-white">
        <DialogHeader>
          <DialogTitle className="text-white">Connect Mobile Money</DialogTitle>
          <DialogDescription className="text-gray-400">
            Accept instant payments from customers
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="phone" className="text-white">Mobile Money Number</Label>
            <Input
              id="phone"
              value={form.phoneNumber}
              onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
              placeholder="+233 24 123 4567"
              className="bg-gray-800 border-gray-700 text-white"
              data-testid="input-phone-modal"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="provider" className="text-white">Mobile Money Provider</Label>
            <Select value={form.momoProvider} onValueChange={(value) => setForm({ ...form, momoProvider: value })}>
              <SelectTrigger className="bg-gray-800 border-gray-700 text-white" data-testid="select-provider-modal">
                <SelectValue placeholder="Choose provider" />
              </SelectTrigger>
              <SelectContent>
                {MOMO_PROVIDERS.map((provider) => (
                  <SelectItem key={provider.value} value={provider.value}>
                    <div className="flex items-center space-x-2">
                      <span>{provider.icon}</span>
                      <span>{provider.label}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="bg-green-900/30 border border-green-700 rounded-lg p-3">
            <p className="text-green-300 text-sm">
              ✅ Customers will be able to pay you directly via Mobile Money
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} className="border-gray-600 text-gray-400 hover:bg-gray-800" data-testid="button-cancel-payments">
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit} 
            className="bg-green-500 hover:bg-green-600 text-white"
            disabled={!form.phoneNumber}
            data-testid="button-save-payments"
          >
            Connect Mobile Money
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}