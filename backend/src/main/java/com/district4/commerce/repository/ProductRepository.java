package com.district4.commerce.repository;

import com.district4.commerce.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, String> {

    /** Active items for a seasonal batch — inactive (season-ended) products are excluded. */
    List<Product> findByCollectionTypeAndActiveTrue(String collectionType);
}
