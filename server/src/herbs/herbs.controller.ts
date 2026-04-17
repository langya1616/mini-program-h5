import { Controller, Get, Post, Query, Body, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { HerbsService } from './herbs.service';

@Controller('herbs')
export class HerbsController {
  constructor(private readonly herbsService: HerbsService) {}

  /**
   * 按药材名称查询道地产区
   * GET /api/herbs/by-name?name=艾叶
   */
  @Get('by-name')
  async findByHerbName(@Query('name') name: string) {
    if (!name) {
      return {
        code: 400,
        msg: '参数错误：name 不能为空',
        data: null,
      };
    }
    return this.herbsService.findByHerbName(name);
  }

  /**
   * 按省份查询道地药材
   * GET /api/herbs/by-province?province=湖北&city=宜昌&district=兴山
   */
  @Get('by-province')
  async findByProvince(
    @Query('province') province: string,
    @Query('city') city?: string,
    @Query('district') district?: string,
  ) {
    if (!province) {
      return {
        code: 400,
        msg: '参数错误：province 不能为空',
        data: null,
      };
    }
    return this.herbsService.findByProvince(province, city, district);
  }

  /**
   * 获取所有药材列表
   * GET /api/herbs/list
   */
  @Get('list')
  async getAllHerbs() {
    return this.herbsService.getAllHerbs();
  }

  /**
   * 获取所有省份列表
   * GET /api/herbs/provinces
   */
  @Get('provinces')
  async getAllProvinces() {
    return this.herbsService.getAllProvinces();
  }

  /**
   * 从Excel URL导入道地药材数据
   * POST /api/herbs/import
   * Body: { "fileUrl": "https://..." }
   */
  @Post('import')
  async importFromExcel(@Body() body: { fileUrl: string }) {
    if (!body.fileUrl) {
      return {
        code: 400,
        msg: '参数错误：fileUrl 不能为空',
        data: null,
      };
    }
    return this.herbsService.importFromExcelUrl(body.fileUrl);
  }

  /**
   * 上传Excel文件导入道地药材数据
   * POST /api/herbs/upload
   * FormData: file: Excel文件
   */
  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadExcel(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      return {
        code: 400,
        msg: '参数错误：请上传Excel文件',
        data: null,
      };
    }
    return this.herbsService.importFromExcelBuffer(file.buffer);
  }
}
