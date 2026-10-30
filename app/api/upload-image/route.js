import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get('image') || formData.get('file');

    if (!file) {
      return NextResponse.json(
        { error: 'No image file provided' },
        { status: 400 }
      );
    }

    // Validate file type if file object
    if (typeof file === 'object' && file.type && !file.type.startsWith('image/')) {
      return NextResponse.json(
        { error: 'File must be an image' },
        { status: 400 }
      );
    }

    const cloudName = process.env.CLOUD_NAME 
    const presetsToTry = ['goldenera', 'unsigned', 'ml_default'];

    let cloudinaryResult = null;
    let lastError = null;

    // Convert file object to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    for (const preset of presetsToTry) {
      try {
        const cFormData = new FormData();
        const blob = new Blob([buffer], { type: file.type || 'image/jpeg' });
        cFormData.append('file', blob, file.name || 'product_image.jpg');
        cFormData.append('upload_preset', preset);
        cFormData.append('folder', 'goldenera');

        const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
          method: 'POST',
          body: cFormData,
        });

        const data = await response.json();
        if (response.ok && data.secure_url) {
          cloudinaryResult = data;
          break;
        } else {
          lastError = data?.error?.message || `HTTP ${response.status}`;
        }
      } catch (err) {
        lastError = err.message;
      }
    }

    if (cloudinaryResult && cloudinaryResult.secure_url) {
      return NextResponse.json({
        success: true,
        filename: cloudinaryResult.public_id,
        imageUrl: cloudinaryResult.secure_url,
        message: 'Image uploaded to Cloudinary successfully'
      });
    }

    return NextResponse.json(
      { error: `Cloudinary upload failed: ${lastError || 'Invalid upload preset'}` },
      { status: 500 }
    );
  } catch (error) {
    console.error('Error uploading image:', error);
    return NextResponse.json(
      { error: 'Failed to upload image: ' + error.message },
      { status: 500 }
    );
  }
}

