import { Controller, Get, Res, NotFoundException } from '@nestjs/common';
import { Response } from 'express';
import { AppService } from '@/app.service';
import * as fs from 'fs';
import * as path from 'path';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('hello')
  getHello(): { status: string; data: string } {
    return {
      status: 'success',
      data: this.appService.getHello()
    };
  }

  @Get('health')
  getHealth(): { status: string; data: string } {
    return {
      status: 'success',
      data: new Date().toISOString(),
    };
  }

  @Get('download-miniprogram')
  downloadMiniprogram(@Res() res: Response) {
    const filePath = path.join(__dirname, '../../../yaoxieba-dist.tar.gz');

    if (!fs.existsSync(filePath)) {
      throw new NotFoundException('File not found');
    }

    const fileStream = fs.createReadStream(filePath);
    res.setHeader('Content-Type', 'application/gzip');
    res.setHeader('Content-Disposition', 'attachment; filename=yaoxieba-dist.tar.gz');
    fileStream.pipe(res);
  }
}
