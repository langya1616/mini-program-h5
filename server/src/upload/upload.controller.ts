import { Controller, Post, UseInterceptors, UploadedFile, HttpCode } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import * as path from 'path';
import * as fs from 'fs';
import { v4 as uuidv4 } from 'uuid';

@Controller('upload')
export class UploadController {
  @Post()
  @HttpCode(200)
  @UseInterceptors(FileInterceptor('file', {
    storage: memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
  }))
  async uploadFile(@UploadedFile() file: Express.Multer.File) {
    console.log('[upload] received file:', file?.originalname, 'size:', file?.size);

    if (!file) {
      return { code: 400, msg: '没有收到文件', data: null };
    }

    try {
      // 生成唯一文件名
      const ext = path.extname(file.originalname) || '.jpg';
      const filename = `${uuidv4()}${ext}`;

      // 上传目录
      const uploadDir = path.resolve(__dirname, '../../../../assets/uploads');
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      const filePath = path.join(uploadDir, filename);

      // 保存文件
      if (file.buffer) {
        fs.writeFileSync(filePath, file.buffer);
      } else if (file.path) {
        // 如果是磁盘存储，复制文件
        fs.copyFileSync(file.path, filePath);
      } else {
        return { code: 500, msg: '无法获取文件内容', data: null };
      }

      // 返回文件URL
      const url = `/api/files/uploads/${filename}`;
      console.log('[upload] file saved, url:', url);

      return {
        code: 200,
        msg: '上传成功',
        data: { url, filename, size: file.size }
      };
    } catch (error) {
      console.error('[upload] error:', error);
      return { code: 500, msg: '上传失败', data: null };
    }
  }
}
