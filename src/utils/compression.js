import imageCompression from 'browser-image-compression';

export async function compressImage(file, onProgress) {
  const options = {
    maxSizeMB: 1, // Max sizes usually target sensible web amounts
    maxWidthOrHeight: 2048,
    useWebWorker: true,
    onProgress: onProgress,
    initialQuality: 0.8, // Good trade-off between size and quality
    alwaysKeepResolution: true // Prefer retaining dimensions over crazy resize
  };
  
  try {
    const compressedFile = await imageCompression(file, options);
    return compressedFile;
  } catch (error) {
    console.error("Compression error:", error);
    throw error;
  }
}

export function downloadFile(file, originalName) {
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  
  // Create new name: original-min.ext
  const lastDotPos = originalName.lastIndexOf('.');
  const name = lastDotPos !== -1 ? originalName.substring(0, lastDotPos) : originalName;
  const ext = lastDotPos !== -1 ? originalName.substring(lastDotPos) : '';
  
  a.download = `${name}-min${ext}`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
