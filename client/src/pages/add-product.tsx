import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Navigation } from "@/components/navigation";
import { useAuth } from "@/hooks/use-auth";
import { useIsMobile } from "@/hooks/use-mobile";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  Camera, 
  Upload,
  Package,
  DollarSign,
  FileText,
  Tag,
  Loader2,
  ArrowLeft,
  Eye,
  Mic
} from "lucide-react";
import type { Category } from "@shared/schema";
import { TraditionalVoiceRecorder } from "@/components/TraditionalVoiceRecorder";

const productSchema = z.object({
  name: z.string().min(2, "Product name must be at least 2 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  voiceDescriptionUrl: z.string().optional(),
  price: z.string().min(1, "Price is required").refine((val) => {
    const num = parseFloat(val);
    return !isNaN(num) && num > 0;
  }, "Price must be a valid positive number"),
  categoryId: z.string().min(1, "Please select a category"),
  imageUrl: z.string().url("Please enter a valid image URL"),
  isAvailable: z.boolean().default(true),
});

type ProductForm = z.infer<typeof productSchema>;

export default function AddProduct() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isMobile = useIsMobile();
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [voiceDescriptionUrl, setVoiceDescriptionUrl] = useState<string | null>(null);

  const { data: categories, isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const form = useForm<ProductForm>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      description: "",
      voiceDescriptionUrl: "",
      price: "",
      categoryId: "",
      imageUrl: "",
      isAvailable: true,
    },
  });

  const createProductMutation = useMutation({
    mutationFn: async (productData: {
      name: string;
      description: string;
      voiceDescriptionUrl?: string;
      price: string;
      categoryId: number;
      imageUrl: string;
      isAvailable: boolean;
    }) => {
      return await apiRequest("/api/seller/products/add", "POST", productData);
    },
    onSuccess: () => {
      toast({
        title: "Product created successfully!",
        description: "Your product is now live on the marketplace.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/seller/products"] });
      queryClient.invalidateQueries({ queryKey: ["/api/seller"] });
      setLocation("/seller");
    },
    onError: (error) => {
      toast({
        title: "Failed to create product",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (data: ProductForm) => {
    if (!user) return;

    await createProductMutation.mutateAsync({
      ...data,
      voiceDescriptionUrl: voiceDescriptionUrl || undefined,
      categoryId: parseInt(data.categoryId),
    });
  };

  const watchedValues = form.watch();

  if (!user || user.role !== 'seller') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
            <p className="text-muted-foreground">Only sellers can add products.</p>
            <div className="mt-4 space-x-2">
              <Button variant="outline" onClick={() => setLocation("/")}>
                Go Home
              </Button>
              <Button onClick={() => setLocation("/signup")}>
                Become a Seller
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const ProductPreview = () => (
    <Card className="overflow-hidden">
      <div className="relative">
        {watchedValues.imageUrl ? (
          <img
            src={watchedValues.imageUrl}
            alt="Product preview"
            className="w-full h-48 object-cover"
            onError={(e) => {
              e.currentTarget.src = "https://via.placeholder.com/400x300?text=Invalid+Image+URL";
            }}
          />
        ) : (
          <div className="w-full h-48 bg-muted flex items-center justify-center">
            <Camera className="w-12 h-12 text-muted-foreground" />
          </div>
        )}
        {!watchedValues.isAvailable && (
          <div className="absolute top-2 right-2 bg-destructive text-destructive-foreground px-2 py-1 rounded text-xs font-semibold">
            Unavailable
          </div>
        )}
      </div>
      <CardContent className="p-4">
        <h3 className="font-semibold text-foreground mb-1">
          {watchedValues.name || "Product Name"}
        </h3>
        <p className="text-sm text-muted-foreground mb-2">
          {user.name}
        </p>
        <div className="flex justify-between items-center">
          <span className="text-lg font-bold text-ghana-green">
            GH₵ {watchedValues.price || "0.00"}
          </span>
          <div className="flex items-center space-x-1">
            <span className="w-4 h-4 text-yellow-400">★</span>
            <span className="text-sm text-muted-foreground">New</span>
          </div>
        </div>
        {watchedValues.description && (
          <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
            {watchedValues.description}
          </p>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className={`min-h-screen bg-background ${isMobile ? 'pb-20' : ''}`}>
      <Navigation />
      
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Button 
              variant="ghost" 
              onClick={() => setLocation("/seller")}
              data-testid="back-button"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-foreground" data-testid="page-title">
                Add New Product
              </h1>
              <p className="text-muted-foreground">List your product on the marketplace</p>
            </div>
          </div>
          
          <Button
            variant="outline"
            onClick={() => setIsPreviewMode(!isPreviewMode)}
            data-testid="preview-toggle"
          >
            <Eye className="w-4 h-4 mr-2" />
            {isPreviewMode ? "Edit" : "Preview"}
          </Button>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Form */}
          <Card className={isPreviewMode && isMobile ? "hidden" : ""}>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Package className="w-5 h-5" />
                <span>Product Details</span>
              </CardTitle>
              <CardDescription>
                Fill in the information about your product
              </CardDescription>
            </CardHeader>
            
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" data-testid="add-product-form">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Product Name</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder="Enter product name"
                            data-testid="product-name-input"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea
                            {...field}
                            placeholder="Describe your product in detail..."
                            rows={4}
                            data-testid="product-description-input"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Traditional Voice Description */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Mic className="w-4 h-4 text-green-600" />
                      <span className="text-sm font-medium text-green-800 dark:text-green-200">
                        Traditional Market Voice Description (Optional)
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Record a voice description like you would explain your product to a customer at the market. This helps build trust and connection!
                    </p>
                    
                    <TraditionalVoiceRecorder 
                      onVoiceDescriptionSaved={(audioUrl) => {
                        setVoiceDescriptionUrl(audioUrl);
                        form.setValue('voiceDescriptionUrl', audioUrl);
                        toast({
                          title: "🎉 Voice Description Added!",
                          description: "Your traditional market voice will help customers trust your product.",
                        });
                      }}
                    />
                    
                    {voiceDescriptionUrl && (
                      <div className="p-3 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          <span className="text-sm font-medium text-green-800 dark:text-green-200">
                            Voice description saved! 🇬🇭
                          </span>
                        </div>
                        <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                          Your customers will hear your authentic market voice when viewing this product.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="price"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Price (GH₵)</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                              <Input
                                {...field}
                                type="number"
                                step="0.01"
                                placeholder="0.00"
                                className="pl-10"
                                data-testid="product-price-input"
                              />
                            </div>
                          </FormControl>
                          
                          {/* Ambassador Market Intelligence */}
                          <div className="mt-2 p-3 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 rounded-lg">
                            <div className="flex items-center gap-2 mb-2">
                              <div className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center">
                                <span className="text-white text-xs font-bold">J</span>
                              </div>
                              <span className="text-sm font-medium text-purple-800 dark:text-purple-300">
                                💡 Fatima's Pricing Insight
                              </span>
                            </div>
                            <div className="text-sm text-purple-700 dark:text-purple-300 space-y-1">
                              <div className="flex justify-between">
                                <span>Suggested Range:</span>
                                <span className="font-semibold">GH₵ 15.00 - 25.00</span>
                              </div>
                              <div className="text-xs text-purple-600 dark:text-purple-400">
                                Based on 12 similar products in East Legon area
                              </div>
                            </div>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="categoryId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="category-select">
                                <SelectValue placeholder="Select category" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {categoriesLoading ? (
                                <SelectItem value="" disabled>Loading categories...</SelectItem>
                              ) : (
                                categories?.map((category) => (
                                  <SelectItem 
                                    key={category.id} 
                                    value={category.id.toString()}
                                    data-testid={`category-option-${category.id}`}
                                  >
                                    <div className="flex items-center space-x-2">
                                      <i className={`fas ${category.icon} text-sm`}></i>
                                      <span>{category.name}</span>
                                    </div>
                                  </SelectItem>
                                ))
                              )}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="imageUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Product Image URL</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Camera className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input
                              {...field}
                              type="url"
                              placeholder="https://example.com/image.jpg"
                              className="pl-10"
                              data-testid="product-image-url-input"
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                        <p className="text-xs text-muted-foreground">
                          Enter a direct link to your product image. You can use image hosting services like Imgur or upload to your website.
                        </p>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="isAvailable"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">Product Availability</FormLabel>
                          <p className="text-sm text-muted-foreground">
                            Mark as available for customers to purchase
                          </p>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="availability-switch"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <div className="flex space-x-4">
                    <Button
                      type="button"
                      variant="outline"
                      className="flex-1"
                      onClick={() => setLocation("/seller")}
                      data-testid="cancel-button"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      className="flex-1 bg-ghana-green hover:bg-ghana-green/90"
                      disabled={createProductMutation.isPending}
                      data-testid="submit-button"
                    >
                      {createProductMutation.isPending ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Creating...
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4 mr-2" />
                          Create Product
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>

          {/* Preview */}
          <div className={!isPreviewMode && isMobile ? "hidden" : ""}>
            <div className="sticky top-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Product Preview</h3>
              <ProductPreview />
              
              {/* Ambassador Partnership Status */}
              <div className="mt-4 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-sm">J</span>
                  </div>
                  <div>
                    <div className="font-semibold text-purple-800 dark:text-purple-300">Your Digital Partner</div>
                    <div className="text-sm text-purple-600 dark:text-purple-400">Fatima - East Legon Ambassador</div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-white dark:bg-gray-800 p-2 rounded flex items-center gap-1">
                    <span className="text-green-500">✓</span>
                    <span>Photo guidance</span>
                  </div>
                  <div className="bg-white dark:bg-gray-800 p-2 rounded flex items-center gap-1">
                    <span className="text-green-500">✓</span>
                    <span>Price research</span>
                  </div>
                  <div className="bg-white dark:bg-gray-800 p-2 rounded flex items-center gap-1">
                    <span className="text-green-500">✓</span>
                    <span>Customer reach</span>
                  </div>
                  <div className="bg-white dark:bg-gray-800 p-2 rounded flex items-center gap-1">
                    <span className="text-purple-500">⚡</span>
                    <span>Live promotion</span>
                  </div>
                </div>
              </div>
              
              <div className="mt-4 p-4 bg-muted/30 rounded-lg">
                <h4 className="font-medium text-foreground mb-2">Tips for better listings:</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Use clear, high-quality images</li>
                  <li>• Write detailed product descriptions</li>
                  <li>• Set competitive prices</li>
                  <li>• Choose the correct category</li>
                  <li>• Include key product features</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
