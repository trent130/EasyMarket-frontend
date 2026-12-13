import { Plus } from "lucide-react";
import { AddProductModal } from "./addProductModal";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { effectiveRole } from "@/utils/roles";

export const AddProductButton = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, loading } = useAuth();

  // Only sellers (student accounts) can create listings; offering the action
  // to buyers or admins just leads to a rejected request.
  if (loading || effectiveRole(user) !== 'student') {
    return null;
  }

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="group inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg transition-[background-color,transform] duration-fast ease-standard hover:bg-primary/90 active:scale-[0.98]"
      >
        <Plus className="w-5 h-5 transition-transform duration-fast ease-standard [@media(hover:hover)]:group-hover:rotate-90" />
        <span className="font-medium">Add Product</span>
      </button>
      <AddProductModal open={isOpen} onOpenChange={setIsOpen} />
    </>
  );
};
