package com.ecommerce.project.Controller;

import com.ecommerce.project.Model.Category;
import com.ecommerce.project.Model.Product;
import com.ecommerce.project.Payload.APIResponce;
import com.ecommerce.project.Payload.ProductPageResponce;
import com.ecommerce.project.Payload.ProductRequestDTO;
import com.ecommerce.project.Payload.ProductResponceDTO;
import com.ecommerce.project.Service.ProductService;
import com.ecommerce.project.config.AppConst;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class ProductController {

    @Autowired
    private ProductService productService;

    /** Public catalog. If a dealer's token is sent, prices are wholesale. */
    @GetMapping("/public/products")
    public ResponseEntity<ProductPageResponce> getAllProducts(
            @RequestParam(name = "keyword", required = false) String keyword,
            @RequestParam(name = "category", required = false) String category,
            @RequestParam(name = "sortBy", defaultValue = AppConst.SORT_PRODUCTS_BY, required = false) String sortBy,
            @RequestParam(name = "pageNumber", defaultValue = AppConst.Page_Number, required = false) Integer pageNumber,
            @RequestParam(name = "pageSize", defaultValue = AppConst.Page_Size, required = false) Integer pageSize) {
        return new ResponseEntity<>(productService.getProducts(keyword, category, sortBy, pageNumber, pageSize), HttpStatus.OK);
    }

    @GetMapping("/public/products/{productId}")
    public ResponseEntity<ProductResponceDTO> getProductById(@PathVariable String productId) {
        return new ResponseEntity<>(productService.getProductById(productId), HttpStatus.OK);
    }

    @GetMapping("/public/categories")
    public ResponseEntity<List<Category>> getCategories() {
        return new ResponseEntity<>(productService.getCategories(), HttpStatus.OK);
    }

    @GetMapping("/public/health")
    public ResponseEntity<Map<String, String>> health() {
        return ResponseEntity.ok(Map.of("status", "UP"));
    }

    // ---------------------------------------------------------------- admin

    @GetMapping("/admin/products")
    public ResponseEntity<List<Product>> getAllProductsAdmin() {
        return new ResponseEntity<>(productService.getAllProductsAdmin(), HttpStatus.OK);
    }

    @PostMapping("/admin/products")
    public ResponseEntity<Product> addProduct(@Valid @RequestBody ProductRequestDTO request) {
        return new ResponseEntity<>(productService.createProduct(request), HttpStatus.CREATED);
    }

    @PutMapping("/admin/products/{productId}")
    public ResponseEntity<Product> updateProduct(@PathVariable String productId, @Valid @RequestBody ProductRequestDTO request) {
        return new ResponseEntity<>(productService.updateProduct(productId, request), HttpStatus.OK);
    }

    @PatchMapping("/admin/products/{productId}/stock")
    public ResponseEntity<Product> updateStock(@PathVariable String productId, @RequestBody Map<String, Integer> body) {
        return new ResponseEntity<>(productService.updateStock(productId, body.get("stock")), HttpStatus.OK);
    }

    @DeleteMapping("/admin/products/{productId}")
    public ResponseEntity<APIResponce> deleteProduct(@PathVariable String productId) {
        productService.deleteProduct(productId);
        return new ResponseEntity<>(new APIResponce("Product deleted", true), HttpStatus.OK);
    }
}
