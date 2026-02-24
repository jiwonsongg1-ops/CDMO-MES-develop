package com.samsung.mes.dto;

import lombok.Data;

@Data
public class ProcessDto {
    private Long id;
    private String name;
    private Integer stepOrder;
    private String description;
    private Double temp;
    private Double ph;
    private String time;
}
