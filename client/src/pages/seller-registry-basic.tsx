import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { ArrowLeft, Store, MapPin, Package, Users, TrendingUp, Shield } from "lucide-react";
import { Link } from "wouter";

// Registry form schema for Level 1 (Basic)
const basicRegistrySchema = z.object({
  businessName: z.string().min(2, "Business name must be at least 2 characters").max(100, "Business name must be less than 100 characters"),
  marketLocation: z.string().min(2, "Market location is required").max(100, "Location must be less than 100 characters"),
  generalLocation: z.string().optional(),
  primaryProducts: z.string().min(1, "At least one product is required").max(500, "Product list too long"),
  phoneNumber: z.string().min(10, "Valid phone number required").max(15, "Phone number too long"),
  description: z.string().optional().refine(val => !val || val.length <= 500, "Description must be less than 500 characters"),
});

type BasicRegistryForm = z.infer<typeof basicRegistrySchema>;

export default function SellerRegistryBasic() {
  const { toast } = useToast();
  const [products, setProducts] = useState<string[]>([]);
  const [newProduct, setNewProduct] = useState("");

  const form = useForm<BasicRegistryForm>({
    resolver: zodResolver(basicRegistrySchema),
    defaultValues: {
      businessName: "",
      marketLocation: "",
      generalLocation: "",
      primaryProducts: "",
      phoneNumber: "",
      description: "",
    },
  });

  // Check current registry status
  const { data: registryStatus, isLoading: statusLoading } = useQuery({
    queryKey: ["/api/seller-registry/status"],
    retry: false,
  });

  // Registry registration mutation
  const registrationMutation = useMutation({
    mutationFn: async (data: BasicRegistryForm) => {
      const registryData = {
        ...data,
        primaryProducts: products,
      };
      return apiRequest("/api/seller-registry/register", "POST", registryData);
    },
    onSuccess: (data) => {
      toast({
        title: "🎉 Registration Successful!",
        description: "You're now registered in the Empawa Seller Registry - Level 1 (Basic)",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/seller-registry/status"] });
    },
    onError: (error: any) => {
      toast({
        title: "Registration Failed",
        description: error.message || "Failed to register in the seller registry",
        variant: "destructive",
      });
    },
  });

  const addProduct = () => {
    if (newProduct.trim() && !products.includes(newProduct.trim())) {
      const updatedProducts = [...products, newProduct.trim()];
      setProducts(updatedProducts);
      form.setValue("primaryProducts", updatedProducts.join(", "));
      setNewProduct("");
    }
  };

  const removeProduct = (productToRemove: string) => {
    const updatedProducts = products.filter(p => p !== productToRemove);
    setProducts(updatedProducts);
    form.setValue("primaryProducts", updatedProducts.join(", "));
  };

  const onSubmit = (data: BasicRegistryForm) => {
    if (products.length === 0) {
      toast({
        title: "Products Required",
        description: "Please add at least one product to continue",
        variant: "destructive",
      });
      return;
    }
    registrationMutation.mutate(data);
  };

  // If already registered, show status
  if (registryStatus?.registered && registryStatus?.registry) {
    return (
      <div className="max-w-4xl mx-auto p-6 space-y-6" data-testid="seller-registry-status">
        <div className="flex items-center gap-4">
          <Link href="/seller" data-testid="link-back-dashboard">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
        </div>

        <Card className="border-green-200 bg-green-50 dark:bg-green-900/20">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="bg-green-100 dark:bg-green-900/50 p-2 rounded-lg">
                <Shield className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <CardTitle className="text-green-800 dark:text-green-200">Registry Active</CardTitle>
                <CardDescription className="text-green-600 dark:text-green-300">
                  You're registered in the Empawa Seller Registry
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-green-700 dark:text-green-300 mb-1">Business Name</p>
                <p className="text-green-800 dark:text-green-200" data-testid="text-business-name">{registryStatus?.registry?.businessName || ''}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-green-700 dark:text-green-300 mb-1">Registry Level</p>
                <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-200" data-testid="badge-registry-level">
                  Level {registryStatus?.registry?.registryLevel === 'basic' ? '1' : registryStatus?.registry?.registryLevel === 'verified' ? '2' : '3'} - {registryStatus?.registry?.registryLevel?.toUpperCase() || 'UNKNOWN'}
                </Badge>
              </div>
              <div>
                <p className="text-sm font-medium text-green-700 dark:text-green-300 mb-1">Market Location</p>
                <p className="text-green-800 dark:text-green-200" data-testid="text-market-location">{registryStatus?.registry?.marketLocation || ''}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-green-700 dark:text-green-300 mb-1">Products</p>
                <div className="flex flex-wrap gap-1">
                  {(Array.isArray(registryStatus?.registry?.primaryProducts) ? registryStatus?.registry?.primaryProducts as string[] : []).map((product: string, index: number) => (
                    <Badge key={index} variant="outline" className="text-xs" data-testid={`badge-product-${index}`}>
                      {product}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            {registryStatus?.canUpgrade && (
              <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-700">
                <div className="flex items-start gap-3">
                  <TrendingUp className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5" />
                  <div>
                    <p className="font-medium text-blue-800 dark:text-blue-200">Ready to Upgrade?</p>
                    <p className="text-sm text-blue-600 dark:text-blue-300 mt-1">
                      Unlock more features with Level 2 (Verified) or Level 3 (Premium) registration
                    </p>
                    <Button size="sm" className="mt-3" data-testid="button-upgrade-registry">
                      Request Upgrade
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6" data-testid="seller-registry-form">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/seller" data-testid="link-back-dashboard">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
        </Link>
      </div>

      <div className="text-center space-y-2">
        <div className="flex items-center justify-center gap-2 mb-4">
          <div className="bg-primary/10 p-3 rounded-lg">
            <Store className="h-8 w-8 text-primary" />
          </div>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Join the Seller Registry</h1>
        <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
          Register your business in the Empawa Seller Registry to be discovered by buyers across Ghana. 
          Start with Level 1 (Basic) registration - it's free and takes just a few minutes.
        </p>
      </div>

      {/* Benefits Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card className="border-blue-200 bg-blue-50 dark:bg-blue-900/20">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3 mb-2">
              <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <h3 className="font-medium text-blue-800 dark:text-blue-200">Buyer Discovery</h3>
            </div>
            <p className="text-sm text-blue-600 dark:text-blue-300">
              Get found by buyers searching for your products in your area
            </p>
          </CardContent>
        </Card>
        
        <Card className="border-green-200 bg-green-50 dark:bg-green-900/20">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3 mb-2">
              <MapPin className="h-5 w-5 text-green-600 dark:text-green-400" />
              <h3 className="font-medium text-green-800 dark:text-green-200">Local Presence</h3>
            </div>
            <p className="text-sm text-green-600 dark:text-green-300">
              Showcase your market location and connect with nearby customers
            </p>
          </CardContent>
        </Card>
        
        <Card className="border-purple-200 bg-purple-50 dark:bg-purple-900/20">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3 mb-2">
              <TrendingUp className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              <h3 className="font-medium text-purple-800 dark:text-purple-200">Growth Path</h3>
            </div>
            <p className="text-sm text-purple-600 dark:text-purple-300">
              Upgrade to higher levels for QR codes and premium features
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Registration Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Level 1 (Basic) Registration
          </CardTitle>
          <CardDescription>
            Fill out your business information to get started in the seller registry
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="businessName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Business Name *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="e.g. Akua's Rice Store" 
                          {...field}
                          data-testid="input-business-name"
                        />
                      </FormControl>
                      <FormDescription>
                        The name customers will see when they find you
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="phoneNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="e.g. +233501234567" 
                          {...field}
                          data-testid="input-phone-number"
                        />
                      </FormControl>
                      <FormDescription>
                        Your direct contact number for buyers
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="marketLocation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Market Location *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="e.g. Makola Market, Kejetia Market" 
                          {...field}
                          data-testid="input-market-location"
                        />
                      </FormControl>
                      <FormDescription>
                        The specific market where you operate
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="generalLocation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>City/Region</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="e.g. Accra, Kumasi, Tamale" 
                          {...field}
                          data-testid="input-general-location"
                        />
                      </FormControl>
                      <FormDescription>
                        Your city or region for broader discovery
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Product Management */}
              <div className="space-y-4">
                <FormLabel>Products You Sell *</FormLabel>
                <div className="flex gap-2">
                  <Input
                    placeholder="Add a product (e.g. Rice, Tomatoes, Yam)"
                    value={newProduct}
                    onChange={(e) => setNewProduct(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addProduct())}
                    data-testid="input-new-product"
                  />
                  <Button type="button" onClick={addProduct} variant="outline" data-testid="button-add-product">
                    Add
                  </Button>
                </div>
                
                {products.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {products.map((product, index) => (
                      <Badge 
                        key={index} 
                        variant="secondary" 
                        className="cursor-pointer hover:bg-destructive hover:text-destructive-foreground"
                        onClick={() => removeProduct(product)}
                        data-testid={`badge-product-${index}`}
                      >
                        {product} ×
                      </Badge>
                    ))}
                  </div>
                )}
                <p className="text-sm text-muted-foreground">
                  Add the main products you sell. Buyers will find you when searching for these items.
                </p>
              </div>

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Business Description</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Tell buyers about your business, quality, and what makes you special..." 
                        className="resize-none"
                        rows={3}
                        {...field}
                        data-testid="textarea-description"
                      />
                    </FormControl>
                    <FormDescription>
                      Optional: Help buyers understand what makes your business unique
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex gap-4 pt-4">
                <Button 
                  type="submit" 
                  disabled={registrationMutation.isPending}
                  className="flex-1"
                  data-testid="button-register"
                >
                  {registrationMutation.isPending ? "Registering..." : "Register My Business"}
                </Button>
                <Link href="/seller">
                  <Button type="button" variant="outline" data-testid="button-cancel">
                    Cancel
                  </Button>
                </Link>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}