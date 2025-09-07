/**
 * Utility function to compress an image
 * @param file The image file to compress
 * @param maxWidth Maximum width for the compressed image
 * @param maxHeight Maximum height for the compressed image
 * @param quality Compression quality (0-1)
 * @returns Compressed image as Blob
 */
export async function compressImage(
  file: File,
  maxWidth = 800,
  maxHeight = 800,
  quality = 0.7
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      
      img.onload = () => {
        let width = img.width;
        let height = img.height;
        
        if (width > height) {
          if (width > maxWidth) {
            height = Math.round(height * maxWidth / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round(width * maxHeight / height);
            height = maxHeight;
          }
        }
        
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error('Failed to compress image'));
            }
          },
          file.type,
          quality
        );
      };
      
      img.onerror = () => {
        reject(new Error('Failed to load image'));
      };
    };
    
    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };
  });
}

/**
 * Utility function to convert a Blob to a base64 string
 * @param blob The blob to convert
 * @returns The base64 string
 */
export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(blob);
    reader.onloadend = () => {
      const base64data = reader.result as string;
      resolve(base64data);
    };
    reader.onerror = () => {
      reject(new Error('Failed to convert blob to base64'));
    };
  });
}

/**
 * For development: Use Blob URLs instead of external image hosting
 * This creates an in-memory URL that's valid for the current session
 * (Not suitable for production as URLs are lost on page refresh)
 */
export async function uploadToLocalBlobStorage(file: File): Promise<string> {
  try {
    if (file.size > 8 * 1024 * 1024) {
      throw new Error('Image too large. Please select an image under 8MB.');
    }
    
    const compressedImage = await compressImage(file);
    console.log(`Original size: ${(file.size / 1024 / 1024).toFixed(2)}MB, Compressed size: ${(compressedImage.size / 1024 / 1024).toFixed(2)}MB`);
    
    const blobUrl = URL.createObjectURL(compressedImage);
    return blobUrl;
  } catch (error) {
    console.error('Error creating local image URL:', error);
    throw error;
  }
}

/**
 * Upload image to ImgBB and return the direct image URL
 * @param file The image file to upload
 * @returns The URL of the uploaded image on ImgBB
 */
export async function uploadToImgBB(file: File): Promise<string> {
  try {
    if (file.size > 32 * 1024 * 1024) { // ImgBB limit is 32MB
      throw new Error('Image too large. Please select an image under 32MB.');
    }

    const formData = new FormData();
    formData.append('image', file); // Directly append the file object
    
    const apiKey = '1fcc1bf2402e84bd38604f7217d3297c'; // Get your own API key from https://api.imgbb.com/
    
    const response = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
      method: 'POST',
      body: formData, // Let fetch set the Content-Type header
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`ImgBB upload failed: ${errorData.error?.message || response.statusText}`);
    }
    
    const { data } = await response.json();
    console.log('Image uploaded successfully to ImgBB:', data.url);
    
    return data.display_url || data.url;
  } catch (error) {
    console.error('Error uploading to ImgBB:', error);
    throw error;
  }
}

export const uploadToImgur = uploadToLocalBlobStorage; 
