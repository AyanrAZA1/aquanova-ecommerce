package com.ecommerce.project.Service;

import com.ecommerce.project.Model.Category;
import com.ecommerce.project.Model.Product;
import com.ecommerce.project.Payload.ProductPageResponce;
import com.ecommerce.project.Payload.ProductRequestDTO;
import com.ecommerce.project.Payload.ProductResponceDTO;

import java.util.List;

public interface ProductService {

    ProductPageResponce getProducts(String keyword, String category, String sortBy, Integer pageNumber, Integer pageSize);

    ProductResponceDTO getProductById(String productId);

    List<Category> getCategories();

    /** Maps a product for the current caller - dealer or retail price is decided here, on the server. */
    ProductResponceDTO toResponse(Product product, boolean dealer);

    // ---------- admin ----------
    List<Product> getAllProductsAdmin();

    Product createProduct(ProductRequestDTO request);

    Product updateProduct(String productId, ProductRequestDTO request);

    Product updateStock(String productId, Integer stock);

    void deleteProduct(String productId);
}
