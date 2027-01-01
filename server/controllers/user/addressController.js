
import User from "../../models/User.js";

const indianStates = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
];

const validateAddress = (address) => {
  const errors = [];

  if (!address.name?.trim() || address.name.trim().length < 4) {
    errors.push("Name must contain at least 3 characters.");
  }

  if (!/^[6-9]\d{9}$/.test(String(address.phone || ""))) {
    errors.push("Enter a valid 10-digit mobile number.");
  }

  if (!address.street?.trim() || address.street.trim().length < 10) {
    errors.push("Address must contain at least 10 characters.");
  }

  if (!address.city?.trim() || address.city.trim().length < 5) {
    errors.push("Enter a valid district or city.");
  }

  if (!indianStates.includes(address.state?.trim())) {
    errors.push("Please select a valid Indian state or union territory.");
  }

  if (!/^\d{6}$/.test(String(address.pincode || ""))) {
    errors.push("PIN code must contain exactly 6 digits.");
  }

  return errors;
};

// Get Saved Addresses
export const getAddresses = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      addresses: user.addresses,
    });
  } catch (error) {
    console.error("Get addresses error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch addresses.",
    });
  }
};

// Add New Address
export const addAddress = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const addressData = {
      name: req.body.name?.trim(),
      phone: String(req.body.phone || "").trim(),
      street: req.body.street?.trim(),
      city: req.body.city?.trim(),
      state: req.body.state?.trim(),
      pincode: String(req.body.pincode || "").trim(),
      addressType: req.body.addressType || "Home",
    };

    const errors = validateAddress(addressData);

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: errors[0],
        errors,
      });
    }

    user.addresses.push(addressData);

    await user.save();

    return res.status(201).json({
      success: true,
      message: "Address added successfully.",
      addresses: user.addresses,
    });
  } catch (error) {
    console.error("Add address error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to add address.",
    });
  }
};

// Update Address
export const updateAddress = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const address = user.addresses.id(req.params.addressId);

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found.",
      });
    }

    const addressData = {
      name: req.body.name !== undefined ? req.body.name.trim() : address.name,
      phone: req.body.phone !== undefined ? String(req.body.phone).trim() : address.phone,
      street: req.body.street !== undefined ? req.body.street.trim() : address.street,
      city: req.body.city !== undefined ? req.body.city.trim() : address.city,
      state: req.body.state !== undefined ? req.body.state.trim() : address.state,
      pincode: req.body.pincode !== undefined ? String(req.body.pincode).trim() : address.pincode,
      addressType: req.body.addressType || address.addressType,
    };

    const errors = validateAddress(addressData);

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: errors[0],
        errors,
      });
    }

    address.set(addressData);

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Address updated successfully.",
      addresses: user.addresses,
    });
  } catch (error) {
    console.error("Update address error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update address.",
    });
  }
};

// Delete Address
export const deleteAddress = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const address = user.addresses.id(req.params.addressId);

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found.",
      });
    }

    address.deleteOne();

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Address deleted successfully.",
      addresses: user.addresses,
    });
  } catch (error) {
    console.error("Delete address error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete address.",
    });
  }
};
