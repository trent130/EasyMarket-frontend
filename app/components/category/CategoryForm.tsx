import React from 'react';
import { FolderPlus } from 'lucide-react';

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
          <label htmlFor="categoryName" className="block text-sm font-medium text-muted-foreground">
            Category Name
          </label>
          <input
            type="text"
            id="categoryName"
            name="categoryName"
            className="mt-1 block w-full rounded-md border border-input px-3 py-2 shadow-sm bg-background focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            required
          />
        </div>

        <div>
          <label htmlFor="categoryDescription" className="block text-sm font-medium text-muted-foreground">
            Description
          </label>
          <textarea
            id="categoryDescription"
            name="categoryDescription"
            rows={3}
            className="mt-1 block w-full rounded-md border border-input px-3 py-2 shadow-sm bg-background focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            required
          />
        </div>
      </div>

      <button
        type="submit"
        className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-primary-foreground bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
      >
        Add Category
      </button>
    </form>
  );
}
