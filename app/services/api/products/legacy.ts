import { productsApiService } from './service';

// Backward compatibility exports
export const addProductApi = {
    validateProduct: productsApiService.validateProduct,
    saveDraft: productsApiService.saveDraft,
    updateDraft: productsApiService.updateDraft,
    getDraft: productsApiService.getDraft,
    publishDraft: productsApiService.publishDraft,
    deleteDraft: productsApiService.deleteDraft,
    uploadImage: productsApiService.uploadImage,
    deleteImage: productsApiService.deleteImage,
};

export const myProductsApi = {
    getMyProducts: productsApiService.getMyProducts,
    createProduct: productsApiService.createProduct,
    updateProduct: productsApiService.updateProduct,
    deleteProduct: productsApiService.deleteProduct,
};
