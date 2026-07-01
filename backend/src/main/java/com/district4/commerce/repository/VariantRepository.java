package com.district4.commerce.repository;

import com.district4.commerce.model.Variant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VariantRepository extends JpaRepository<Variant, String> {
    List<Variant> findByProduct_Id(String productId);
}
