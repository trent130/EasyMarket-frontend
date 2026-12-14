import React from 'react';
import { FolderPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

export default function CategoryForm() {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle form submission
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 card-surface p-8 rounded-3xl max-w-xl mx-auto">
      <div className="flex items-center space-x-4">
        <FolderPlus className="w-6 h-6 text-primary" />
        <h2 className="text-2xl font-semibold text-foreground font-display">Add New Category</h2>
      </div>

      <div className="space-y-4">
        <div>
          <Label htmlFor="categoryName" className="block text-muted-foreground">
            Category Name
          </Label>
          <Input
            type="text"
            id="categoryName"
            name="categoryName"
            className="mt-1"
            required
          />
        </div>

        <div>
          <Label htmlFor="categoryDescription" className="block text-muted-foreground">
            Description
          </Label>
          <Textarea
            id="categoryDescription"
            name="categoryDescription"
            rows={3}
            className="mt-1"
            required
          />
        </div>
      </div>

      <Button type="submit" className="w-full">
        Add Category
      </Button>
    </form>
  );
}
