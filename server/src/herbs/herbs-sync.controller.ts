import { Controller, Get, Query } from '@nestjs/common';
import { HerbSyncService } from './herb-sync.service';

@Controller('herbs-sync')
export class HerbsSyncController {
  constructor(private readonly herbSyncService: HerbSyncService) {}

  /**
   * 同步所有已知省份的道地药材目录
   * GET /api/herbs-sync/all
   */
  @Get('all')
  async syncAllProvinces() {
    return this.herbSyncService.syncProvinceHerbCatalogs();
  }

  /**
   * 同步指定省份的道地药材目录
   * GET /api/herbs-sync/province?name=湖北
   */
  @Get('province')
  async syncProvince(@Query('name') name: string) {
    if (!name) {
      return {
        code: 400,
        msg: '参数错误：name 不能为空',
        data: null,
      };
    }
    return this.herbSyncService.syncProvinceHerbs(name);
  }

  /**
   * 获取已知省份列表
   * GET /api/herbs-sync/known-provinces
   */
  @Get('known-provinces')
  async getKnownProvinces() {
    return {
      code: 200,
      msg: 'success',
      data: this.herbSyncService.getKnownProvinces(),
    };
  }
}
