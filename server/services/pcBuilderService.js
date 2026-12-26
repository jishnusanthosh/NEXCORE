
import Product from "../models/Products.js";

export const checkPCCompatibility = async (productIds) => {
  const products = await Product.find({
    _id: { $in: productIds },
    isActive: true,
  });

  const errors = [];
  const warnings = [];

  const getProduct = (category) =>
    products.find((product) => product.category === category);

  const cpu = getProduct("CPU");
  const motherboard = getProduct("Motherboard");
  const ram = getProduct("RAM");
  const gpu = getProduct("GPU");
  const psu = getProduct("Power Supply");
  const cabinet = getProduct("Cabinet");
  const cooler = getProduct("Cooler");

  // Check CPU and motherboard socket
  if (cpu && motherboard) {
    const cpuSocket = cpu.compatibility?.socket;
    const motherboardSocket = motherboard.compatibility?.socket;

    if (!cpuSocket || !motherboardSocket) {
      warnings.push("CPU and motherboard socket compatibility is not verified.");
    } else if (cpuSocket !== motherboardSocket) {
      errors.push(
        `CPU socket ${cpuSocket} does not match motherboard socket ${motherboardSocket}.`
      );
    }
  }

  // Check motherboard and RAM type
  if (motherboard && ram) {
    const ramType = ram.compatibility?.ramType;
    const supportedRamTypes =
      motherboard.compatibility?.supportedRamTypes || [];

    if (!ramType || supportedRamTypes.length === 0) {
      warnings.push("Motherboard and RAM compatibility is not verified.");
    } else if (!supportedRamTypes.includes(ramType)) {
      errors.push(
        `Motherboard does not support ${ramType} RAM.`
      );
    }
  }

  // Check GPU and cabinet clearance
  if (gpu && cabinet) {
    const gpuLength = gpu.compatibility?.gpuLength;
    const maxGpuLength = cabinet.compatibility?.maxGpuLength;

    if (!gpuLength || !maxGpuLength) {
      warnings.push("GPU and cabinet clearance is not verified.");
    } else if (gpuLength > maxGpuLength) {
      errors.push(
        `GPU length (${gpuLength} mm) exceeds cabinet clearance (${maxGpuLength} mm).`
      );
    }
  }

  // Check PSU wattage
  if (psu) {
    const psuWattage = psu.compatibility?.wattage;
    const requiredWattage = gpu?.compatibility?.requiredWattage;

    if (!psuWattage || !requiredWattage) {
      warnings.push("Power supply wattage compatibility is not verified.");
    } else if (psuWattage < requiredWattage) {
      errors.push(
        `Power supply (${psuWattage}W) is below the required wattage (${requiredWattage}W).`
      );
    }
  }

  // Check motherboard and cabinet form factor
  if (motherboard && cabinet) {
    const motherboardFormFactor =
      motherboard.compatibility?.formFactor;

    const supportedFormFactors =
      cabinet.compatibility?.supportedFormFactors || [];

    if (!motherboardFormFactor || supportedFormFactors.length === 0) {
      warnings.push("Motherboard and cabinet form factor compatibility is not verified.");
    } else if (!supportedFormFactors.includes(motherboardFormFactor)) {
      errors.push(
        `Cabinet does not support ${motherboardFormFactor} motherboard.`
      );
    }
  }

  // Check CPU cooler socket compatibility
  if (cpu && cooler) {
    const cpuSocket = cpu.compatibility?.socket;
    const supportedSockets =
      cooler.compatibility?.supportedSockets || [];

    if (!cpuSocket || supportedSockets.length === 0) {
      warnings.push("CPU cooler socket compatibility is not verified.");
    } else if (!supportedSockets.includes(cpuSocket)) {
      errors.push(
        `Cooler does not support CPU socket ${cpuSocket}.`
      );
    }
  }

  // Check cooler height and cabinet clearance
  if (cooler && cabinet) {
    const coolerHeight = cooler.compatibility?.coolerHeight;
    const maxCoolerHeight =
      cabinet.compatibility?.maxCoolerHeight;

    if (!coolerHeight || !maxCoolerHeight) {
      warnings.push("Cooler and cabinet clearance is not verified.");
    } else if (coolerHeight > maxCoolerHeight) {
      errors.push(
        `Cooler height (${coolerHeight} mm) exceeds cabinet clearance (${maxCoolerHeight} mm).`
      );
    }
  }

  const totalPrice = products.reduce(
    (total, product) => total + product.price,
    0
  );

  return {
    compatible: errors.length === 0,
    errors,
    warnings,
    totalPrice,
    products,
  };
};
