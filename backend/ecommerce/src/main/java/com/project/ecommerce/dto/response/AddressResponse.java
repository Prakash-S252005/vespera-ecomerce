package com.project.ecommerce.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AddressResponse {
    private Long addressId;
    private Long userId;
    private String fullName;
    private String phoneNumber;
    private String houseNumber;
    private String street;
    private String city;
    private String state;
    private String pincode;
}
