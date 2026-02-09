import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useState, useEffect } from "react";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ProductConditionSelect } from "./ProductConditionSelect";
import { productsApiService } from "@/services/api/products";
import { toast } from "sonner";
import { ProductDraft, Category } from "@/types/product";
const formSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  price: z.string().refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
    message: "Price must be a positive number",
  }),
  quantity: z.string().refine((val) => !isNaN(Number(val)) && Number(val) >= 0, {
    message: "Quantity must be a non-negative number",
  }),
  category: z.string().min(1, "Please select a category"),
  condition: z.string().min(1, "Please select a condition"),
  // Optional textbook fields
  isbn: z.string().optional(),
  author: z.string().optional(),
  edition: z.string().optional(),
  course_code: z.string().optional(),
  subject: z.string().optional(),
  exchange_option: z.enum(['sell', 'exchange', 'both']).optional(),
});
type FormValues = z.infer<typeof formSchema>;
interface AddProductFormProps {
  onSuccess?: () => void;
}
export const AddProductForm = ({ onSuccess }: AddProductFormProps) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [showTextbookFields, setShowTextbookFields] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
      price: "",
      quantity: "",
      category: "",
      condition: "",
      isbn: "",
      author: "",
      edition: "",
      course_code: "",
      subject: "",
    },
  });

  // Fetch categories on component mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const categoriesData = await productsApiService.getCategories();
        if (Array.isArray(categoriesData)) {
          setCategories(categoriesData);
        } else {
          console.warn('Categories API returned non-array data:', categoriesData);
          setCategories([]);
        }
      } catch (error) {
        console.error('Failed to fetch categories:', error);
        setCategories([]);
      } finally {
        setLoadingCategories(false);
      }
    };
    fetchCategories();
  }, []);
  const onSubmit = async (data: FormValues) => {
    try {
      console.log("Form submitted:", data);
      
      // Convert string values to appropriate types and match ProductDraft interface
      const selectedCategory = categories.find(cat => cat.slug === data.category);
      const productData: ProductDraft = {
        title: data.name,
        description: data.description,
        price: parseFloat(data.price),
        category: selectedCategory?.id || 1, // Use selected category ID
        condition: data.condition as 'new' | 'good' | 'fair' | 'poor',
        images: [], // No images for now
        in_stock: parseInt(data.quantity, 10) > 0,
        draft: true,
        // Add textbook fields if provided
        ...(data.isbn && { isbn: data.isbn }),
        ...(data.author && { author: data.author }),
        ...(data.edition && { edition: data.edition }),
        ...(data.course_code && { course_code: data.course_code }),
        ...(data.subject && { subject: data.subject }),
        ...(data.exchange_option && { exchange_option: data.exchange_option }),
      };

      // Use the actual API service instead of simulation
      await productsApiService.saveDraft(productData);
      
      toast.success("Product added successfully");
      form.reset();
      onSuccess?.();
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to add product";
      toast.error(errorMessage);
      console.error("Error adding product:", error);
    }
  };
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Product Name</FormLabel>
              <FormControl>
                <Input placeholder="Enter product name" {...field} />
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
                  placeholder="Enter product description"
                  className="resize-none"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="price"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Price</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="quantity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Quantity</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min="0"
                    placeholder="0"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Category</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder={loadingCategories ? "Loading..." : "Select a category"} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.slug}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="condition"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Condition</FormLabel>
                <FormControl>
                  <ProductConditionSelect
                    value={field.value}
                    onChange={field.onChange}
                    placeholder="Select condition"
                    required
                    className="w-full"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Textbook Fields Toggle */}
        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="textbook-toggle"
            checked={showTextbookFields}
            onChange={(e) => setShowTextbookFields(e.target.checked)}
            className="rounded border-input"
          />
          <label htmlFor="textbook-toggle" className="text-sm font-medium">
            This is a textbook (add ISBN, author, etc.)
          </label>
        </div>

        {/* Textbook-specific fields */}
        {showTextbookFields && (
          <div className="space-y-4 p-4 border border-border rounded-lg bg-muted/30">
            <h3 className="text-sm font-semibold">Textbook Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="isbn"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>ISBN</FormLabel>
                    <FormControl>
                      <Input placeholder="978-0-123456-78-9" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="author"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Author</FormLabel>
                    <FormControl>
                      <Input placeholder="Author name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="edition"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Edition</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 5th Edition" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="course_code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Course Code</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., CS101" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="subject"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subject</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Computer Science" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="exchange_option"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Exchange Option</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select option" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="sell">Sell Only</SelectItem>
                        <SelectItem value="exchange">Exchange Only</SelectItem>
                        <SelectItem value="both">Sell or Exchange</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
        )}

        <Button
          type="submit"
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
          disabled={form.formState.isSubmitting || loadingCategories}
        >
          {form.formState.isSubmitting ? "Adding..." : "Add Product"}
        </Button>
      </form>
    </Form>
  );
};
