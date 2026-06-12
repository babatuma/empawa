import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { validateGhanaPhoneNumber, formatGhanaPhoneNumber } from "@/lib/auth-utils";
import { ShoppingBag, Loader2, User, Store } from "lucide-react";

const signupSchema = z.object({
  phoneNumber: z.string()
    .min(1, "Phone number is required")
    .refine(validateGhanaPhoneNumber, "Please enter a valid Ghana phone number"),
  name: z.string().min(2, "Name must be at least 2 characters"),
  userType: z.enum(["buyer", "seller"], {
    required_error: "Please select whether you want to buy or sell",
  }),
  businessName: z.string().optional(),
  businessAddress: z.string().optional(),
}).refine((data) => {
  if (data.userType === "seller") {
    return data.businessName && data.businessName.length >= 2;
  }
  return true;
}, {
  message: "Business name is required for sellers",
  path: ["businessName"],
});

type SignupForm = z.infer<typeof signupSchema>;

export default function Signup() {
  const [, setLocation] = useLocation();
  const { signup, isSignupLoading } = useAuth();
  const { toast } = useToast();

  const form = useForm<SignupForm>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      phoneNumber: "",
      name: "",
      userType: "buyer",
      businessName: "",
      businessAddress: "",
    },
  });

  const userType = form.watch("userType");

  const onSubmit = async (data: SignupForm) => {
    try {
      const formattedPhone = formatGhanaPhoneNumber(data.phoneNumber);
      await signup({
        phone: formattedPhone,
        name: data.name,
        role: data.userType,
      });
      
      toast({
        title: "Account created successfully",
        description: "Welcome to EmpowerApp!",
      });
      
      setLocation("/");
    } catch (error) {
      toast({
        title: "Signup failed",
        description: error instanceof Error ? error.message : "An error occurred during signup",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-ghana-green/10 to-ghana-gold/10 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <div className="w-12 h-12 bg-gradient-to-r from-ghana-green to-ghana-gold rounded-full flex items-center justify-center">
              <ShoppingBag className="text-white text-lg" />
            </div>
            <span className="text-2xl font-bold text-ghana-green">EmpowerApp</span>
          </div>
          <CardTitle className="text-2xl font-bold text-foreground" data-testid="signup-title">
            Create Your Account
          </CardTitle>
          <CardDescription>
            Join Ghana's growing marketplace community
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" data-testid="signup-form">
              <FormField
                control={form.control}
                name="phoneNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number</FormLabel>
                    <FormControl>
                      <div className="flex">
                        <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-input bg-muted text-muted-foreground text-sm">
                          +233
                        </span>
                        <Input
                          {...field}
                          type="tel"
                          placeholder="50 123 4567"
                          className="rounded-l-none"
                          data-testid="phone-input"
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Enter your full name"
                        data-testid="name-input"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="userType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>I want to</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        value={field.value}
                        className="grid grid-cols-2 gap-3"
                        data-testid="user-type-radio"
                      >
                        <div className="flex items-center space-x-2 p-3 border border-input rounded-lg hover:bg-muted/50 cursor-pointer">
                          <RadioGroupItem value="buyer" id="buyer" />
                          <Label htmlFor="buyer" className="flex items-center space-x-2 cursor-pointer">
                            <User className="w-4 h-4" />
                            <span>Buy Products</span>
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2 p-3 border border-input rounded-lg hover:bg-muted/50 cursor-pointer">
                          <RadioGroupItem value="seller" id="seller" />
                          <Label htmlFor="seller" className="flex items-center space-x-2 cursor-pointer">
                            <Store className="w-4 h-4" />
                            <span>Sell Products</span>
                          </Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {userType === "seller" && (
                <>
                  <FormField
                    control={form.control}
                    name="businessName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Business Name</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder="Enter your business name"
                            data-testid="business-name-input"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="businessAddress"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Business Address (Optional)</FormLabel>
                        <FormControl>
                          <Textarea
                            {...field}
                            placeholder="Enter your business address"
                            rows={2}
                            data-testid="business-address-input"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}

              <Button
                type="submit"
                className="w-full bg-ghana-green hover:bg-ghana-green/90"
                disabled={isSignupLoading}
                data-testid="signup-button"
              >
                {isSignupLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  <>
                    <i className="fas fa-user-plus mr-2"></i>
                    Create Account
                  </>
                )}
              </Button>

              <div className="text-center text-sm text-muted-foreground">
                Already have an account?{" "}
                <Link href="/login" className="text-ghana-green hover:text-ghana-gold transition-colors font-medium" data-testid="login-link">
                  Login here
                </Link>
              </div>

              <div className="text-center text-xs text-muted-foreground">
                By continuing, you agree to our Terms of Service and Privacy Policy
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
