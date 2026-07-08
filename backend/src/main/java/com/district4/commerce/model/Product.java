package com.district4.commerce.model;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "products")
public class Product {

    @Id
    private String id;

    @Column(nullable = false, length = 512)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    /** Price in cents to avoid floating-point errors. */
    @Column(nullable = false)
    private Integer price;

    @Column(length = 2048)
    private String imageUrl;

    /** Grouping label for a trend drop (e.g. "SKYWALKERS", "SS26"). Nullable. */
    @Column(length = 128)
    private String collectionTag;

    /** Short editorial concept title for a drop (e.g. "THE SPIRE INCIDENT"). Nullable. */
    @Column(length = 256)
    private String trendTheme;

    /** Seasonal retail grouping: "BACK_TO_SCHOOL", "VIRAL_TRENDS", "CORE_ESSENTIALS". Nullable. */
    @Column(length = 64)
    private String collectionType;

    /** Toggled off instantly when a season ends; inactive products are hidden from collection feeds. */
    @Column(nullable = false)
    private boolean active = true;

    @OneToMany(
        mappedBy = "product",
        cascade = CascadeType.ALL,
        orphanRemoval = true,
        fetch = FetchType.EAGER
    )
    @JsonManagedReference
    private List<Variant> variants = new ArrayList<>();

    protected Product() {}

    public Product(String id, String title, String description, Integer price, String imageUrl) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.price = price;
        this.imageUrl = imageUrl;
    }

    public String getId() { return id; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public Integer getPrice() { return price; }
    public String getImageUrl() { return imageUrl; }
    public String getCollectionTag() { return collectionTag; }
    public String getTrendTheme() { return trendTheme; }
    public String getCollectionType() { return collectionType; }
    public boolean isActive() { return active; }
    public List<Variant> getVariants() { return variants; }

    public void setTitle(String title) { this.title = title; }
    public void setDescription(String description) { this.description = description; }
    public void setPrice(Integer price) { this.price = price; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public void setCollectionTag(String collectionTag) { this.collectionTag = collectionTag; }
    public void setTrendTheme(String trendTheme) { this.trendTheme = trendTheme; }
    public void setCollectionType(String collectionType) { this.collectionType = collectionType; }
    public void setActive(boolean active) { this.active = active; }
    public void setVariants(List<Variant> variants) { this.variants = variants; }
}
