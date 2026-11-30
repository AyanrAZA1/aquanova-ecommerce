package com.ecommerce.project.Service;

import com.ecommerce.project.Exception.APIException;
import com.ecommerce.project.Exception.ResourceNotFoundException;
import com.ecommerce.project.Model.Category;
import com.ecommerce.project.Model.Product;
import com.ecommerce.project.Payload.ProductPageResponce;
import com.ecommerce.project.Payload.ProductRequestDTO;
import com.ecommerce.project.Payload.ProductResponceDTO;
import com.ecommerce.project.Repositories.CategoryRepo;
import com.ecommerce.project.Repositories.ProductRepo;
import com.ecommerce.project.utils.AuthUtils;
import com.ecommerce.project.utils.IdGenerator;
import com.google.cloud.Timestamp;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Stream;

@Service
public class ProductServiceimpl implements ProductService {

    @Autowired
    private ProductRepo productRepo;

    @Autowired
    private CategoryRepo categoryRepo;

    @Autowired
    private AuthUtils authUtils;

    @Override
    public ProductPageResponce getProducts(String keyword, String category, String sortBy,
                                           Integer pageNumber, Integer pageSize) {
        boolean dealer = authUtils.isDealer();
        Stream<Product> stream = productRepo.findAllCached().stream().filter(Product::isActive);

        if (category != null && !category.isBlank() && !"all".equalsIgnoreCase(category)) {
            stream = stream.filter(p -> category.equalsIgnoreCase(p.getCategory()));
        }
        if (keyword != null && !keyword.isBlank()) {
            String q = keyword.trim().toLowerCase(Locale.ROOT);
            stream = stream.filter(p -> matches(p, q));
        }

        Comparator<Product> comparator = switch (sortBy == null ? "popular" : sortBy) {
            case "price_asc" -> Comparator.comparing(p -> priceFor(p, dealer));
            case "price_desc" -> Comparator.comparing((Product p) -> priceFor(p, dealer)).reversed();
            case "rating" -> Comparator.comparing((Product p) -> nz(p.getRating())).reversed();
            case "newest" -> Comparator.comparing(Product::getCreatedAt,
                    Comparator.nullsLast(Comparator.reverseOrder()));
            case "name" -> Comparator.comparing(Product::getName, String.CASE_INSENSITIVE_ORDER);
            default -> Comparator.comparing((Product p) -> nz(p.getRating()) * Math.log10(10 + nzi(p.getReviewCount())))
                    .reversed();
        };

        List<Product> all = stream.sorted(comparator).toList();
        int size = Math.max(1, Math.min(pageSize, 100));
        int page = Math.max(0, pageNumber);
        int from = Math.min(page * size, all.size());
        int to = Math.min(from + size, all.size());
        int totalPages = (int) Math.ceil(all.size() / (double) size);

        ProductPageResponce response = new ProductPageResponce();
        response.setContent(all.subList(from, to).stream().map(p -> toResponse(p, dealer)).toList());
        response.setPageNumber(page);
        response.setPageSize(size);
        response.setTotalElements((long) all.size());
        response.setTotalPages(totalPages);
        response.setLastPage(page >= totalPages - 1);
        return response;
    }

    private boolean matches(Product p, String q) {
        return contains(p.getName(), q) || contains(p.getBrand(), q) || contains(p.getCategory(), q)
                || contains(p.getShortDescription(), q)
                || (p.getTags() != null && p.getTags().stream().anyMatch(t -> contains(t, q)));
    }

    private boolean contains(String value, String q) {
        return value != null && value.toLowerCase(Locale.ROOT).contains(q);
    }

    @Override
    public ProductResponceDTO getProductById(String productId) {
        Product product = productRepo.findById(productId)
                .filter(Product::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", productId));
        return toResponse(product, authUtils.isDealer());
    }

    @Override
    public List<Category> getCategories() {
        return categoryRepo.findAllSorted();
    }

    @Override
    public ProductResponceDTO toResponse(Product p, boolean dealer) {
        ProductResponceDTO dto = new ProductResponceDTO();
        dto.setProductId(p.getProductId());
        dto.setName(p.getName());
        dto.setCategory(p.getCategory());
        dto.setBrand(p.getBrand());
        dto.setShortDescription(p.getShortDescription());
        dto.setDescription(p.getDescription());
        dto.setFeatures(p.getFeatures());
        dto.setSpecs(p.getSpecs());
        dto.setMrp(p.getMrp());
        double price = priceFor(p, dealer);
        dto.setPrice(price);
        dto.setPriceType(dealer ? "WHOLESALE" : "RETAIL");
        if (dealer) {
            dto.setRetailPrice(p.getRetailPrice());
        }
        dto.setMinOrderQty(dealer ? Math.max(1, nzi(p.getDealerMinQty())) : 1);
        if (p.getMrp() != null && p.getMrp() > 0) {
            dto.setDiscountPercent((int) Math.round((1 - price / p.getMrp()) * 100));
        }
        dto.setStock(nzi(p.getStock()));
        dto.setInStock(nzi(p.getStock()) > 0);
        dto.setImageUrl(p.getImageUrl());
        dto.setImages(p.getImages());
        dto.setRating(p.getRating());
        dto.setReviewCount(p.getReviewCount());
        dto.setWarrantyMonths(p.getWarrantyMonths());
        dto.setTags(p.getTags());
        return dto;
    }

    static double priceFor(Product p, boolean dealer) {
        if (dealer && p.getDealerPrice() != null) {
            return p.getDealerPrice();
        }
        return nz(p.getRetailPrice());
    }

    private static double nz(Double d) {
        return d == null ? 0 : d;
    }

    private static int nzi(Integer i) {
        return i == null ? 0 : i;
    }

    // ---------------------------------------------------------------- admin

    @Override
    public List<Product> getAllProductsAdmin() {
        return productRepo.findAll().stream()
                .sorted(Comparator.comparing(Product::getProductId))
                .toList();
    }

    @Override
    public Product createProduct(ProductRequestDTO request) {
        validatePrices(request);
        String id = request.getProductId() != null && !request.getProductId().isBlank()
                ? request.getProductId().trim().toUpperCase(Locale.ROOT)
                : "P" + IdGenerator.random(6);
        if (productRepo.exists(id)) {
            throw new APIException("Product with id " + id + " already exists");
        }
        Product product = new Product();
        apply(product, request);
        product.setRating(4.5);
        product.setReviewCount(0);
        product.setCreatedAt(Timestamp.now());
        product.setUpdatedAt(Timestamp.now());
        productRepo.save(id, product);
        product.setProductId(id);
        return product;
    }

    @Override
    public Product updateProduct(String productId, ProductRequestDTO request) {
        validatePrices(request);
        Product product = productRepo.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", productId));
        apply(product, request);
        product.setUpdatedAt(Timestamp.now());
        productRepo.save(productId, product);
        product.setProductId(productId);
        return product;
    }

    @Override
    public Product updateStock(String productId, Integer stock) {
        if (stock == null || stock < 0) {
            throw new APIException("Stock cannot be negative");
        }
        Product product = productRepo.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", productId));
        Map<String, Object> fields = new HashMap<>();
        fields.put("stock", stock);
        fields.put("updatedAt", Timestamp.now());
        productRepo.update(productId, fields);
        product.setStock(stock);
        return product;
    }

    @Override
    public void deleteProduct(String productId) {
        if (!productRepo.exists(productId)) {
            throw new ResourceNotFoundException("Product", "id", productId);
        }
        productRepo.delete(productId);
    }

    private void validatePrices(ProductRequestDTO r) {
        if (r.getRetailPrice() > r.getMrp()) {
            throw new APIException("Retail price cannot be more than MRP");
        }
        if (r.getDealerPrice() >= r.getRetailPrice()) {
            throw new APIException("Dealer price must be lower than the retail price");
        }
    }

    private void apply(Product product, ProductRequestDTO r) {
        product.setName(r.getName().trim());
        product.setCategory(r.getCategory());
        product.setBrand(r.getBrand());
        product.setShortDescription(r.getShortDescription());
        product.setDescription(r.getDescription());
        product.setFeatures(r.getFeatures() != null ? r.getFeatures() : new ArrayList<>());
        product.setSpecs(r.getSpecs() != null ? r.getSpecs() : new HashMap<>());
        product.setMrp(r.getMrp());
        product.setRetailPrice(r.getRetailPrice());
        product.setDealerPrice(r.getDealerPrice());
        product.setDealerMinQty(r.getDealerMinQty() != null ? r.getDealerMinQty() : 5);
        product.setStock(r.getStock());
        product.setImageUrl(r.getImageUrl());
        product.setImages(r.getImages() != null ? r.getImages() : new ArrayList<>());
        product.setWarrantyMonths(r.getWarrantyMonths());
        product.setTags(r.getTags() != null ? r.getTags() : new ArrayList<>());
        if (r.getActive() != null) {
            product.setActive(r.getActive());
        }
    }
}
