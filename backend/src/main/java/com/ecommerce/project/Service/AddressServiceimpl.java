package com.ecommerce.project.Service;

import com.ecommerce.project.Exception.ForbiddenException;
import com.ecommerce.project.Exception.ResourceNotFoundException;
import com.ecommerce.project.Model.Address;
import com.ecommerce.project.Payload.AddressDTO;
import com.ecommerce.project.Payload.AddressRequestDTO;
import com.ecommerce.project.Repositories.AddressRepo;
import com.ecommerce.project.utils.AuthUtils;
import com.google.cloud.Timestamp;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class AddressServiceimpl implements AddressService {

    @Autowired
    private AddressRepo addressRepo;

    @Autowired
    private AuthUtils authUtils;

    @Autowired
    private ModelMapper modelMapper;

    @Override
    public List<AddressDTO> getMyAddresses() {
        return addressRepo.findByUserId(authUtils.loggedInUserId()).stream()
                .map(a -> modelMapper.map(a, AddressDTO.class))
                .toList();
    }

    @Override
    public AddressDTO createAddress(AddressRequestDTO request) {
        String userId = authUtils.loggedInUser().getUid();
        List<Address> existing = addressRepo.findByUserId(userId);
        Address address = modelMapper.map(request, Address.class);
        String id = addressRepo.newId();
        address.setAddressId(id);
        address.setUserId(userId);
        address.setCreatedAt(Timestamp.now());
        // first address is always the default one
        boolean makeDefault = request.isDefaultAddress() || existing.isEmpty();
        address.setDefaultAddress(makeDefault);
        if (makeDefault) {
            clearDefault(existing);
        }
        addressRepo.save(id, address);
        return modelMapper.map(address, AddressDTO.class);
    }

    @Override
    public AddressDTO updateAddress(String addressId, AddressRequestDTO request) {
        String userId = authUtils.loggedInUserId();
        Address current = getOwnedAddress(addressId, userId);
        Address address = modelMapper.map(request, Address.class);
        address.setAddressId(addressId);
        address.setUserId(userId);
        address.setCreatedAt(current.getCreatedAt());
        if (request.isDefaultAddress()) {
            clearDefault(addressRepo.findByUserId(userId));
        }
        addressRepo.save(addressId, address);
        return modelMapper.map(address, AddressDTO.class);
    }

    @Override
    public void deleteAddress(String addressId) {
        getOwnedAddress(addressId, authUtils.loggedInUserId());
        addressRepo.delete(addressId);
    }

    @Override
    public Address getOwnedAddress(String addressId, String userId) {
        Address address = addressRepo.findById(addressId)
                .orElseThrow(() -> new ResourceNotFoundException("Address", "id", addressId));
        if (!userId.equals(address.getUserId())) {
            throw new ForbiddenException("This address does not belong to you");
        }
        return address;
    }

    private void clearDefault(List<Address> addresses) {
        addresses.stream().filter(Address::isDefaultAddress)
                .forEach(a -> addressRepo.update(a.getAddressId(), Map.of("defaultAddress", false)));
    }
}
