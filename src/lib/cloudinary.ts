import { v2 as cloudinary } from 'cloudinary'
import { Readable } from 'stream'
import type { UploadApiResponse } from 'cloudinary'

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

// Upload a Buffer (from Multer memory storage) to Cloudinary
export function uploadBuffer(buffer: Buffer, options: object): Promise<UploadApiResponse> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error || !result) reject(error ?? new Error('Upload failed'))
      else resolve(result)
    })
    Readable.from(buffer).pipe(stream)
  })
}

export default cloudinary
