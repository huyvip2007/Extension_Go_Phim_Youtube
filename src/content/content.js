/**
 * content.js – Entry point cho Content Script
 * File này được esbuild bundle thành dist/content.bundle.js (IIFE format)
 * Không dùng import/export ở đây – esbuild sẽ xử lý
 */
import { ContentController } from '../controllers/ContentController.js';

// Khởi động ContentController khi trang load xong
const controller = new ContentController();
