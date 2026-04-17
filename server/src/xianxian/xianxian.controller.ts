import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { XianxianService } from './xianxian.service';

@Controller('xianxian')
export class XianxianController {
  constructor(private readonly xianxianService: XianxianService) {}

  /**
   * 按地区查询趁鲜切制企业
   * GET /api/xianxian/by-region?region=甘肃省
   */
  @Get('by-region')
  async findByRegion(@Query('region') region: string) {
    if (!region) {
      return {
        code: 400,
        msg: '参数错误：region 不能为空',
        data: null,
      };
    }
    return this.xianxianService.findByRegion(region);
  }

  /**
   * 按企业名称查询趁鲜切制药材
   * GET /api/xianxian/by-company?companyName=陇西保和堂
   */
  @Get('by-company')
  async findByCompanyName(@Query('companyName') companyName: string) {
    if (!companyName) {
      return {
        code: 400,
        msg: '参数错误：companyName 不能为空',
        data: null,
      };
    }
    return this.xianxianService.findByCompanyName(companyName);
  }

  /**
   * 按地区查询趁鲜切制药材品种（去重）
   * GET /api/xianxian/herbs-by-region?region=甘肃省
   */
  @Get('herbs-by-region')
  async findHerbsByRegion(@Query('region') region: string) {
    if (!region) {
      return {
        code: 400,
        msg: '参数错误：region 不能为空',
        data: null,
      };
    }
    return this.xianxianService.findHerbsByRegion(region);
  }

  /**
   * 按药材名称查询趁鲜切制企业
   * GET /api/xianxian/by-herb?herbName=当归
   */
  @Get('by-herb')
  async findByHerbName(@Query('herbName') herbName: string) {
    if (!herbName) {
      return {
        code: 400,
        msg: '参数错误：herbName 不能为空',
        data: null,
      };
    }
    return this.xianxianService.findByHerbName(herbName);
  }

  /**
   * 获取所有地区列表
   * GET /api/xianxian/regions
   */
  @Get('regions')
  async getAllRegions() {
    return this.xianxianService.getAllRegions();
  }

  /**
   * 批量导入官方品种目录
   * POST /api/xianxian/import-official
   */
  @Post('import-official')
  async importOfficialHerbs(@Body() body: { data: Record<string, { total: number; herbs: string[] }> }) {
    return this.xianxianService.importOfficialHerbs(body.data);
  }
}
