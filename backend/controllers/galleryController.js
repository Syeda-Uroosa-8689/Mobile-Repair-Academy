import Gallery from '../models/Gallery.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { removeUpload } from '../utils/files.js';

export const listGallery = asyncHandler(async (_req, res) => {
  const images = await Gallery.find().sort({ createdAt: -1 }).lean();
  res.json({ success: true, images });
});

export const uploadGallery = asyncHandler(async (req, res) => {
  const files = req.files || (req.file ? [req.file] : []);
  if (!files.length) throw new ApiError(400, 'Please choose at least one image to upload.');
  const title = String(req.body.title || 'Academy gallery').trim();
  const category = String(req.body.category || 'Workshop').trim();
  const docs = files.map((file, index) => ({
    title: files.length > 1 ? `${title} ${index + 1}` : title,
    category,
    image: `/uploads/${file.filename}`
  }));
  const images = await Gallery.insertMany(docs);
  res.status(201).json({ success: true, message: `${images.length} gallery image${images.length > 1 ? 's' : ''} uploaded.`, images });
});

export const deleteGallery = asyncHandler(async (req, res) => {
  const item = await Gallery.findById(req.params.id);
  if (!item) throw new ApiError(404, 'Gallery image not found.');
  await removeUpload(item.image);
  await item.deleteOne();
  res.json({ success: true, message: 'Gallery image deleted.' });
});
