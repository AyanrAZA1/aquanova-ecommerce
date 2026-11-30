const cloud = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
const preset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET

export const cloudinaryConfigured = Boolean(cloud && preset)

/** Browser -> Cloudinary upload with an unsigned preset. Returns an optimised delivery URL. */
export async function uploadImage(file: File): Promise<string> {
  if (!cloudinaryConfigured) throw new Error('Cloudinary is not configured')
  const form = new FormData()
  form.append('file', file)
  form.append('upload_preset', preset)
  form.append('folder', 'aquanova/products')
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: 'POST', body: form })
  const json = await res.json()
  if (!res.ok) throw new Error(json.error?.message || 'Upload failed')
  return String(json.secure_url).replace('/upload/', '/upload/f_auto,q_auto,w_800/')
}
