import { Controller, Get, Query } from '@nestjs/common';
import { CollectionService } from './collection.service';

@Controller('collection')
export class CollectionController {

  constructor(private readonly collectionService: CollectionService) {}

  /**
   * 按年份查询集采品种
   */
  @Get('by-year')
  async findByYear(@Query('year') year: string) {
    console.log('=== 按年份查询集采品种 ===');
    console.log('请求参数 year:', year);
    console.log('参数类型:', typeof year);
    console.log('参数是否为空:', year === null || year === undefined || year === '');

    if (!year || year === null || year === undefined || year === '') {
      console.log('返回 400 错误: 年份参数不能为空');
      return {
        code: 400,
        msg: '年份参数不能为空',
        data: null,
      };
    }
    return await this.collectionService.findByYear(year);
  }

  /**
   * 获取所有年份列表
   */
  @Get('years')
  async getAllYears() {
    return await this.collectionService.getAllYears();
  }

  /**
   * 获取所有集采品种（不带规格）
   */
  @Get('varieties')
  async getAllVarieties() {
    return await this.collectionService.getAllVarieties();
  }

  /**
   * 按品种名称查询集采品种
   */
  @Get('by-name')
  async findByVarietyName(@Query('name') name: string) {
    if (!name) {
      return {
        code: 400,
        msg: '品种名称参数不能为空',
        data: null,
      };
    }
    return await this.collectionService.findByVarietyName(name);
  }

  /**
   * 查询2025版药典品种
   */
  @Get('pharmacopoeia-25')
  async findPharmacopoeia25(@Query('keyword') keyword?: string) {
    console.log('=== 查询2025版药典品种 ===');
    console.log('搜索关键词:', keyword);
    return await this.collectionService.findPharmacopoeia25(keyword);
  }
}
