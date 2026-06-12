import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Zap, Package, DollarSign, Users, TrendingUp } from "lucide-react";

export default function DemoSellerSimple() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Seller Dashboard Demo
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            See how credit scoring is integrated into daily workflow
          </p>
        </div>
        
        {/* Credit Score Section - The Key Integration */}
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-green-200 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-green-50 to-yellow-50 dark:from-green-900/20 dark:to-yellow-900/20"></div>
          <div className="relative p-6">
            <div className="flex items-center space-x-2 mb-4">
              <Zap className="w-5 h-5 text-green-600" />
              <h2 className="text-xl font-bold">Your Credit Score</h2>
            </div>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Building your path to business loans through everyday sales
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              {/* Score */}
              <div className="text-center">
                <div className="text-4xl font-bold text-green-600 mb-2">78</div>
                <div className="flex items-center justify-center space-x-2">
                  <span className="text-sm text-gray-600">Credit Score</span>
                  <div className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs">
                    +12 this month
                  </div>
                </div>
              </div>
              
              {/* Progress */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Next: Loan Eligible</span>
                  <span>80 target</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div 
                    className="bg-green-600 h-3 rounded-full" 
                    style={{width: '97.5%'}}
                  ></div>
                </div>
                <p className="text-xs text-gray-600 text-center">
                  2 points to loan eligibility
                </p>
              </div>
              
              {/* Loan Amount */}
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600 mb-1">
                  GHS 7,500
                </div>
                <div className="text-sm text-gray-600 mb-3">
                  Potential Loan Amount
                </div>
                <Link href="/record-sale">
                  <Button size="sm" className="bg-green-600 hover:bg-green-700">
                    Record Sale →
                  </Button>
                </Link>
              </div>
            </div>
            
            <div className="border-t border-gray-200 dark:border-gray-700 mt-6 pt-4">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="font-semibold text-green-600">94.2%</div>
                  <div className="text-xs text-gray-600">On-Time Rate</div>
                </div>
                <div>
                  <div className="font-semibold text-blue-600">47</div>
                  <div className="text-xs text-gray-600">Customers</div>
                </div>
                <div>
                  <div className="font-semibold text-purple-600">GHS 103</div>
                  <div className="text-xs text-gray-600">Avg Sale</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Regular Dashboard Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Products</p>
                <p className="text-2xl font-bold">12</p>
              </div>
              <Package className="w-8 h-8 text-green-600" />
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Sales</p>
                <p className="text-2xl font-bold text-yellow-600">GHS 4,850</p>
              </div>
              <DollarSign className="w-8 h-8 text-yellow-600" />
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Customers</p>
                <p className="text-2xl font-bold">47</p>
              </div>
              <Users className="w-8 h-8 text-blue-600" />
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Growth</p>
                <p className="text-2xl font-bold text-green-600">+24%</p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
          <p className="text-center text-blue-600 dark:text-blue-400">
            💡 <strong>This is how credit scoring integrates seamlessly:</strong> Sellers see their score building naturally within their regular dashboard, not as a standalone technical feature.
          </p>
        </div>
      </div>
    </div>
  );
}