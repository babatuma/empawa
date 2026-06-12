import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Category } from "@shared/schema";

interface CategoryGridProps {
  onCategoryClick?: (categoryId: number) => void;
}

export function CategoryGrid({ onCategoryClick }: CategoryGridProps) {
  const { data: categories, isLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i} className="p-6 text-center">
            <Skeleton className="w-12 h-12 rounded-full mx-auto mb-3" />
            <Skeleton className="h-4 w-16 mx-auto mb-1" />
            <Skeleton className="h-3 w-12 mx-auto" />
          </Card>
        ))}
      </div>
    );
  }

  if (!categories || categories.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No categories available</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {categories.map((category) => (
        <Card
          key={category.id}
          className="p-6 text-center hover:shadow-lg transition-all duration-300 cursor-pointer group hover:scale-105"
          onClick={() => onCategoryClick?.(category.id)}
          data-testid={`category-card-${category.id}`}
        >
          <div className="w-12 h-12 mx-auto mb-3 bg-ghana-green rounded-full flex items-center justify-center group-hover:bg-ghana-gold transition-colors">
            <i className={`fas ${category.icon} text-white`} data-testid={`category-icon-${category.id}`}></i>
          </div>
          <h3 className="font-semibold text-foreground" data-testid={`category-name-${category.id}`}>
            {category.name}
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            120+ items
          </p>
        </Card>
      ))}
    </div>
  );
}
