import * as publicProducts from './publicProducts';
import * as authenticatedProducts from './authenticatedProducts';
import * as drafts from './drafts';
import * as categories from './categories';

export const productsApiService = {
    ...publicProducts,
    ...authenticatedProducts,
    ...drafts,
    ...categories,
};

export default productsApiService;
