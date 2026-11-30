package com.ecommerce.project.Repositories;

import com.ecommerce.project.Model.Category;
import com.ecommerce.project.config.AppConst;
import com.google.cloud.firestore.Firestore;
import org.springframework.stereotype.Repository;

import java.util.Comparator;
import java.util.List;

@Repository
public class CategoryRepo extends FirestoreRepository<Category> {

    public CategoryRepo(Firestore firestore) {
        super(firestore, AppConst.CATEGORIES, Category.class);
    }

    public List<Category> findAllSorted() {
        return findAll().stream()
                .sorted(Comparator.comparing(Category::getSortOrder, Comparator.nullsLast(Comparator.naturalOrder())))
                .toList();
    }
}
