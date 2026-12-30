package com.project.ecommerce.service.impl;

import com.project.ecommerce.dto.request.AddressRequest;
import com.project.ecommerce.dto.response.AddressResponse;
import com.project.ecommerce.entity.Address;
import com.project.ecommerce.entity.User;
import com.project.ecommerce.exception.ResourceNotFoundException;
import com.project.ecommerce.repository.AddressRepository;
import com.project.ecommerce.repository.UserRepository;
import com.project.ecommerce.service.AddressService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AddressServiceImpl implements AddressService {
    private final AddressRepository addressRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public AddressResponse addForUser(Long userId, AddressRequest request) {
        User user = findUser(userId);
        Address address = Address.builder().fullName(request.getFullName()).phoneNumber(request.getPhoneNumber())
                .houseNumber(request.getHouseNumber()).street(request.getStreet()).city(request.getCity())
                .state(request.getState()).pincode(request.getPincode()).user(user).build();
        return ResponseMapper.address(addressRepository.save(address));
    }

    @Override
    @Transactional(readOnly = true)
    public List<AddressResponse> getByUserId(Long userId) {
        findUser(userId);
        return addressRepository.findByUserUserId(userId).stream().map(ResponseMapper::address).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public AddressResponse getById(Long id) {
        return ResponseMapper.address(findAddress(id));
    }

    @Override
    @Transactional
    public AddressResponse update(Long id, AddressRequest request) {
        Address address = findAddress(id);
        address.setFullName(request.getFullName());
        address.setPhoneNumber(request.getPhoneNumber());
        address.setHouseNumber(request.getHouseNumber());
        address.setStreet(request.getStreet());
        address.setCity(request.getCity());
        address.setState(request.getState());
        address.setPincode(request.getPincode());
        return ResponseMapper.address(addressRepository.save(address));
    }

    @Override
    @Transactional
    public void delete(Long id) {
        addressRepository.delete(findAddress(id));
    }

    private Address findAddress(Long id) {
        return addressRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Address not found with id: " + id));
    }

    private User findUser(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
    }
}
