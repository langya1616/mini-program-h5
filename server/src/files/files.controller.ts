import { Controller, Get, Param, Res, NotFoundException } from '@nestjs/common';
import { Response } from 'express';
import * as fs from 'fs';
import * as path from 'path';
import * as https from 'https';
import { S3Storage } from 'coze-coding-dev-sdk';

@Controller('files')
export class FilesController {
  // assets 目录在项目根目录下，server 运行在 server/dist/src 目录
  // 从 dist/src/files 向上四级到项目根目录
  private readonly assetsPath = path.resolve(__dirname, '../../../../assets');

  // 上传文件目录
  private readonly uploadsPath = path.resolve(__dirname, '../../../../assets/uploads');

  // 对象存储实例
  private storage: S3Storage;

  // 政策文件映射表
  private policyMapping: Record<string, string> = {};

  // 加载政策文件映射
  private loadPolicyMapping(): Record<string, string> {
    try {
      const mappingPath = path.resolve(__dirname, './policy-mapping.json');
      if (fs.existsSync(mappingPath)) {
        const content = fs.readFileSync(mappingPath, 'utf-8');
        const mapping = JSON.parse(content);
        console.log(`[files] Loaded ${Object.keys(mapping).length} policy file mappings`);
        return mapping;
      }
    } catch (error) {
      console.warn('[files] Failed to load policy mapping, will use fallback logic:', error.message);
    }
    return {};
  }

  constructor() {
    // 初始化对象存储
    this.storage = new S3Storage({
      endpointUrl: process.env.COZE_BUCKET_ENDPOINT_URL,
      accessKey: '',
      secretKey: '',
      bucketName: process.env.COZE_BUCKET_NAME,
      region: 'cn-beijing',
    });
    
    // 加载政策文件映射
    this.policyMapping = this.loadPolicyMapping();
    console.log(`[files] Loaded ${Object.keys(this.policyMapping).length} policy file mappings`);
  }

  // 规范化文件名用于匹配（去除UUID后缀）
  private normalizeKeyForMatch(key: string): string {
    // 去掉 policy/ 前缀
    let name = key.replace(/^policy\//, '');
    // 去掉UUID后缀（最后8位十六进制字符）
    const parts = name.split('_');
    const lastPart = parts[parts.length - 1];
    if (lastPart && lastPart.length === 8 && /^[a-f0-9]+$/i.test(lastPart)) {
      name = parts.slice(0, -1).join('_');
    }
    return name;
  }

  // 规范化中文文件名用于匹配（转拼音+下划线格式）
  private normalizeChineseName(name: string): string {
    // 这里简化处理：主要处理常见字符替换
    return name
      .replace(/[\u4e00-\u9fa5]/g, (char) => char.charCodeAt(0).toString(36))  // 简单转义
      .replace(/[^\w.-]/g, '_');
  }

  // 查找匹配的storage key
  private findMatchingKey(originalFilename: string): string | null {
    console.log('[files] Finding key for:', originalFilename);

    // 1. 先尝试精确匹配（处理.png等无中文文件）
    if (this.policyMapping[originalFilename]) {
      console.log('[files] Exact match found:', this.policyMapping[originalFilename]);
      return this.policyMapping[originalFilename];
    }

    // 2. 尝试去除UUID后缀后匹配
    const normalizedOriginal = this.normalizeKeyForMatch(originalFilename);
    for (const [key, storageKey] of Object.entries(this.policyMapping)) {
      if (this.normalizeKeyForMatch(key) === normalizedOriginal) {
        console.log('[files] UUID-stripped match found:', storageKey);
        return storageKey;
      }
    }

    // 3. 尝试部分匹配（文件名开头匹配）
    for (const [key, storageKey] of Object.entries(this.policyMapping)) {
      const normalizedKey = this.normalizeKeyForMatch(key);
      if (normalizedKey.startsWith(normalizedOriginal.split('.')[0])) {
        console.log('[files] Prefix match found:', storageKey);
        return storageKey;
      }
    }

    // 4. 如果没有找到映射，直接使用文件名作为 storage key
    // 根据文件扩展名判断类型，添加相应的前缀
    const ext = path.extname(originalFilename).toLowerCase();
    let prefix = '';

    if (ext === '.pdf' || ext === '.doc' || ext === '.docx' || ext === '.xls' || ext === '.xlsx') {
      // 政策文件和技术资料
      prefix = 'policy/';
    } else if (ext === '.png' || ext === '.jpg' || ext === '.jpeg' || ext === '.gif') {
      // 图片文件，不添加前缀
      prefix = '';
    }

    const storageKey = prefix + originalFilename;
    console.log('[files] Using filename as storage key:', storageKey);
    return storageKey;
  }

  // 注意：list 路由必须放在 :filename 前面，否则会被 :filename 匹配
  @Get('list')
  async listFiles() {
    console.log('[files] list files, path:', this.assetsPath);

    if (!fs.existsSync(this.assetsPath)) {
      return {
        code: 500,
        msg: 'assets 目录不存在',
        data: []
      };
    }

    const files = fs.readdirSync(this.assetsPath);
    return {
      code: 200,
      msg: 'success',
      data: files.filter(f => !f.startsWith('.'))
    };
  }

  // 调试端点：列出 policy-mapping.json 的内容
  @Get('debug/mapping')
  async getMappingDebug() {
    return {
      code: 200,
      msg: 'success',
      data: {
        count: Object.keys(this.policyMapping).length,
        keys: Object.keys(this.policyMapping)
      }
    };
  }

  // 获取文件下载URL（用于前端直接下载）
  @Get('download-url/:filename')
  async getDownloadUrl(@Param('filename') filename: string) {
    const decodedFilename = decodeURIComponent(filename);
    const filePath = path.join(this.assetsPath, decodedFilename);
    
    // 本地文件存在，直接返回本地路径
    if (fs.existsSync(filePath)) {
      return {
        code: 200,
        msg: 'success',
        data: {
          url: `/api/files/${encodeURIComponent(decodedFilename)}`,
          type: 'local'
        }
      };
    }
    
    // 尝试从对象存储获取
    try {
      const storageKey = this.findMatchingKey(decodedFilename);
      if (storageKey) {
        const signedUrl = await this.storage.generatePresignedUrl({
          key: storageKey,
          expireTime: 3600
        });
        return {
          code: 200,
          msg: 'success',
          data: {
            url: signedUrl,
            type: 'storage'
          }
        };
      }
    } catch (error) {
      console.error('[files] failed to get download url:', error);
    }
    
    return {
      code: 404,
      msg: '文件不存在',
      data: null
    };
  }

  @Get('uploads/:filename')
  async getUploadFile(@Param('filename') filename: string, @Res() res: Response) {
    // 解码文件名（处理中文）
    const decodedFilename = decodeURIComponent(filename);
    const filePath = path.join(this.uploadsPath, decodedFilename);
    return this.serveLocalFile(filePath, decodedFilename, res);
  }

  @Get(':filename')
  async getFile(@Param('filename') filename: string, @Res() res: Response) {
    // 解码文件名（处理中文）
    const decodedFilename = decodeURIComponent(filename);
    const filePath = path.join(this.assetsPath, decodedFilename);
    
    // 先检查本地文件
    if (fs.existsSync(filePath)) {
      return this.serveLocalFile(filePath, decodedFilename, res);
    }
    
    // 本地文件不存在，尝试从对象存储获取
    try {
      return await this.serveStorageFile(decodedFilename, res);
    } catch (error) {
      console.error('[files] file not found in local or storage:', decodedFilename);
      throw new NotFoundException('文件不存在');
    }
  }

  private serveLocalFile(filePath: string, decodedFilename: string, res: Response) {
    console.log('[files] serving local file:', filePath);

    // 获取文件扩展名，设置 Content-Type
    const ext = path.extname(decodedFilename).toLowerCase();
    const contentTypes: Record<string, string> = {
      '.pdf': 'application/pdf',
      '.doc': 'application/msword',
      '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      '.xls': 'application/vnd.ms-excel',
      '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      '.ppt': 'application/vnd.ms-powerpoint',
      '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.gif': 'image/gif',
    };

    const contentType = contentTypes[ext] || 'application/octet-stream';

    // 设置响应头
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `inline; filename*=UTF-8''${encodeURIComponent(decodedFilename)}`);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    // 读取文件并返回
    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);
  }

  private async serveStorageFile(decodedFilename: string, res: Response) {
    console.log('[files] serving storage file:', decodedFilename);

    // 查找匹配的 storage key
    const storageKey = this.findMatchingKey(decodedFilename);

    if (!storageKey) {
      console.error('[files] No matching storage key found for:', decodedFilename);
      throw new NotFoundException('文件不存在');
    }

    console.log('[files] Found matching key:', storageKey);

    try {
      // 生成签名URL
      const signedUrl = await this.storage.generatePresignedUrl({
        key: storageKey,
        expireTime: 3600 // 1小时有效期
      });

      console.log('[files] downloading from storage URL:', signedUrl);

      // 从签名URL下载文件内容
      const data = await this.downloadFileFromUrl(signedUrl);

      // 获取文件扩展名，设置 Content-Type
      const ext = path.extname(decodedFilename).toLowerCase();
      const contentTypes: Record<string, string> = {
        '.pdf': 'application/pdf',
        '.doc': 'application/msword',
        '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        '.xls': 'application/vnd.ms-excel',
        '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        '.ppt': 'application/vnd.ms-powerpoint',
        '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.gif': 'image/gif',
      };

      const contentType = contentTypes[ext] || 'application/octet-stream';

      // 设置响应头
      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Disposition', `inline; filename*=UTF-8''${encodeURIComponent(decodedFilename)}`);
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
      res.setHeader('Cache-Control', 'public, max-age=3600');

      // 直接返回文件内容
      res.send(data);

      console.log('[files] file served successfully:', decodedFilename);
    } catch (error) {
      console.error('[files] failed to get storage file:', error);
      throw new NotFoundException('文件不存在');
    }
  }

  private downloadFileFromUrl(url: string): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      https.get(url, {
        timeout: 30000, // 30秒超时
        headers: {
          'User-Agent': 'Mozilla/5.0'
        }
      }, (res) => {
        if (res.statusCode !== 200) {
          reject(new Error(`Failed to download file: ${res.statusCode}`));
          return;
        }

        const chunks: Buffer[] = [];

        res.on('data', (chunk) => {
          chunks.push(chunk);
        });

        res.on('end', () => {
          resolve(Buffer.concat(chunks));
        });

        res.on('error', (err) => {
          reject(err);
        });
      }).on('error', (err) => {
        reject(err);
      }).on('timeout', () => {
        reject(new Error('Download timeout'));
      });
    });
  }
}
