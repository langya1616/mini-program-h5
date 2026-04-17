import { Controller, Get, Query } from '@nestjs/common';
import { GapService } from './gap.service';

@Controller('gap')
export class GapController {
  constructor(private readonly gapService: GapService) {}

  /**
   * 按药材名称查询GAP基地
   * GET /api/gap/by-herb?herbName=金银花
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
    return this.gapService.findByHerbName(herbName);
  }

  /**
   * 按省份查询GAP基地
   * GET /api/gap/by-province?province=山东省
   */
  @Get('by-province')
  async findByProvince(@Query('province') province: string) {
    if (!province) {
      return {
        code: 400,
        msg: '参数错误：province 不能为空',
        data: null,
      };
    }
    return this.gapService.findByProvince(province);
  }

  /**
   * 获取所有药材品种列表
   * GET /api/gap/herbs
   */
  @Get('herbs')
  async getAllHerbs() {
    return this.gapService.getAllHerbs();
  }

  /**
   * 获取所有省份列表
   * GET /api/gap/provinces
   */
  @Get('provinces')
  async getAllProvinces() {
    return this.gapService.getAllProvinces();
  }
}
