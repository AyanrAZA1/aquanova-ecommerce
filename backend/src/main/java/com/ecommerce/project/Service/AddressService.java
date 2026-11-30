package com.ecommerce.project.Service;

import com.ecommerce.project.Model.Address;
import com.ecommerce.project.Payload.AddressDTO;
import com.ecommerce.project.Payload.AddressRequestDTO;

import java.util.List;

public interface AddressService {

    List<AddressDTO> getMyAddresses();

    AddressDTO createAddress(AddressRequestDTO request);

    AddressDTO updateAddress(String addressId, AddressRequestDTO request);

    void deleteAddress(String addressId);

    /** Loads an address and makes sure it belongs to the caller. */
    Address getOwnedAddress(String addressId, String userId);
}
