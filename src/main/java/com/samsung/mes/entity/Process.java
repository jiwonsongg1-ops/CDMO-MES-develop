package com.samsung.mes.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.ToString;

@Entity
@Data
public class Process {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private Integer stepOrder;
    private String description;
    
    // Using Double for numeric values, could be String if units included
    private Double temp;
    private Double ph;
    private String time; 

    @ManyToOne
    @JoinColumn(name = "recipe_id")
    @ToString.Exclude
    private Recipe recipe;
}
