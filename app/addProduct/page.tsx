"use client";

import React from "react";
import { AddProductForm } from "@/components/Product/ProductForm";
import DashboardLayout from "@/components/DashboardLayout";

const AddProductPage = () => {
    return (
        <DashboardLayout>
            <div className="container mx-auto py-8">
                <h2 className="text-2xl font-bold mb-6">Add New Product</h2>
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <AddProductForm />
                </div>
            </div>
        </DashboardLayout>
    );
};

export default AddProductPage;