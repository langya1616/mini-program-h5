import { Controller, Get, Header, Res } from '@nestjs/common';
import { Response } from 'express';
import { createReadStream, readFileSync } from 'fs';
import { join } from 'path';

@Controller('download')
export class DownloadController {
  /**
   * 下载小程序部署包
   * GET /api/download/package
   */
  @Get('package')
  @Header('Content-Type', 'application/gzip')
  @Header('Content-Disposition', 'attachment; filename="yaoxieba-dist.tar.gz"')
  downloadPackage(@Res() res: Response) {
    const filePath = join(process.cwd(), 'yaoxieba-dist.tar.gz');
    const file = createReadStream(filePath);
    file.pipe(res);
  }

  /**
   * 下载源代码包
   * GET /api/download/source
   */
  @Get('source')
  @Header('Content-Type', 'application/gzip')
  @Header('Content-Disposition', 'attachment; filename="yaoxieba-source-code.tar.gz"')
  downloadSourceCode(@Res() res: Response) {
    const filePath = join(process.cwd(), 'yaoxieba-source-code.tar.gz');
    const file = createReadStream(filePath);
    file.pipe(res);
  }

  /**
   * 获取下载页面 HTML
   * GET /api/download/page
   */
  @Get('page')
  @Header('Content-Type', 'text/html; charset=utf-8')
  downloadPage(@Res() res: Response) {
    const filePath = join(process.cwd(), 'download.html');
    const html = readFileSync(filePath, 'utf-8');
    res.send(html);
  }
}
