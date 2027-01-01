
import { useEffect, useMemo, useState } from "react";
import Cropper from "react-easy-crop";
import { ImagePlus, X, Check } from "lucide-react";

const EMPTY_IMAGES = [];

function ImageUploader({ images, setImages }) {
  const safeImages = useMemo(
    () => (Array.isArray(images) ? images : EMPTY_IMAGES),
    [images]
  );

  const [selectedImage, setSelectedImage] = useState(null);
  const [queue, setQueue] = useState([]);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [croppedArea, setCroppedArea] = useState(null);

  const previews = useMemo(
    () => safeImages.map((file) => URL.createObjectURL(file)),
    [safeImages]
  );

  useEffect(() => {
    return () => previews.forEach((url) => URL.revokeObjectURL(url));
  }, [previews]);

  useEffect(() => {
    return () => {
      if (selectedImage) URL.revokeObjectURL(selectedImage);
    };
  }, [selectedImage]);

  const openNext = (files) => {
    if (!files.length) {
      setSelectedImage(null);
      setQueue([]);
      return;
    }

    const [first, ...remaining] = files;

    setSelectedImage(URL.createObjectURL(first));
    setQueue(remaining);
    setCrop({ x: 0, y: 0 });
    setCroppedArea(null);
  };

  const handleSelect = (e) => {
    const files = Array.from(e.target.files || []);
    const remaining = 5 - safeImages.length;

    const validFiles = files
      .filter((file) =>
        ["image/jpeg", "image/png", "image/webp"].includes(file.type)
      )
      .slice(0, remaining);

    if (validFiles.length) openNext(validFiles);

    e.target.value = "";
  };

  const handleCropComplete = (_, pixels) => {
    setCroppedArea(pixels);
  };

  const handleApplyCrop = async () => {
    if (!selectedImage || !croppedArea) return;

    const image = new Image();
    image.src = selectedImage;

    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = reject;
    });

    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");

    canvas.width = croppedArea.width;
    canvas.height = croppedArea.height;

    context.drawImage(
      image,
      croppedArea.x,
      croppedArea.y,
      croppedArea.width,
      croppedArea.height,
      0,
      0,
      croppedArea.width,
      croppedArea.height
    );

    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.9)
    );

    if (!blob) return;

    const file = new File([blob], `product-${Date.now()}.jpg`, {
      type: "image/jpeg",
    });

    setImages((prev) => [...prev, file]);
    openNext(queue);
  };

  const removeImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between">
        <label className="text-sm text-gray-300">Product Images</label>
        <span className="text-xs text-gray-400">
          {safeImages.length}/5
        </span>
      </div>

      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#263244] bg-[#111827] p-6 text-gray-400 hover:border-blue-500">
        <ImagePlus size={20} />
        Select Images

        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          hidden
          disabled={safeImages.length >= 5}
          onChange={handleSelect}
        />
      </label>

      {previews.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {previews.map((preview, index) => (
            <div key={preview} className="relative">
              <img
                src={preview}
                alt={`Product ${index + 1}`}
                className="h-32 w-full rounded-lg object-cover"
              />

              {index === 0 && (
                <span className="absolute bottom-2 left-2 rounded bg-blue-600 px-2 py-1 text-xs text-white">
                  Main Image
                </span>
              )}

              <button
                type="button"
                onClick={() => removeImage(index)}
                className="absolute right-2 top-2 rounded-full bg-red-600 p-1 text-white"
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      {selectedImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-xl space-y-4 rounded-xl bg-[#111827] p-4">
            <h3 className="font-semibold text-white">Crop Image</h3>

            <div className="relative h-80 w-full overflow-hidden rounded-lg bg-black">
              <Cropper
                image={selectedImage}
                crop={crop}
                zoom={1}
                aspect={1}
                onCropChange={setCrop}
                onCropComplete={handleCropComplete}
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => openNext(queue)}
                className="rounded-lg border border-[#263244] px-4 py-2 text-gray-300"
              >
                Skip
              </button>

              <button
                type="button"
                onClick={handleApplyCrop}
                disabled={!croppedArea}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
              >
                <Check size={17} />
                Apply Crop
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ImageUploader;
