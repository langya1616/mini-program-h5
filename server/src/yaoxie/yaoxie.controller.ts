import { Controller, Get, Query } from '@nestjs/common';
import { YaoxieService, YaoxieBatch, YaoxieItem } from './yaoxie.service';

@Controller('yaoxie')
export class YaoxieController {
  constructor(private readonly yaoxieService: YaoxieService) {}

  /**
   * 获取所有食药同源物品（按批次分组）
   * GET /api/yaoxie/list
   * @param keyword 可选，搜索关键词
   */
  @Get('list')
  async list(@Query('keyword') keyword?: string) {
    try {
      // 如果有关键词，执行搜索
      if (keyword && keyword.trim() !== '') {
        const items = await this.yaoxieService.searchItems(keyword.trim());
        return {
          code: 200,
          msg: '搜索成功',
          data: items,
        };
      }

      // 否则返回所有物品（按批次分组）
      const groupedItems = await this.yaoxieService.getAllItems();

      return {
        code: 200,
        msg: '查询成功',
        data: groupedItems,
      };
    } catch (error) {
      console.error('获取食药同源列表失败:', error);
      return {
        code: 500,
        msg: '服务器内部错误',
        data: null,
      };
    }
  }

  /**
   * 获取所有批次信息
   * GET /api/yaoxie/batches
   */
  @Get('batches')
  async getBatches() {
    try {
      const batches = await this.yaoxieService.getBatches();
      return {
        code: 200,
        msg: '查询成功',
        data: batches,
      };
    } catch (error) {
      console.error('获取批次信息失败:', error);
      return {
        code: 500,
        msg: '服务器内部错误',
        data: null,
      };
    }
  }

  /**
   * 根据批次ID获取物品
   * GET /api/yaoxie/batch/:id
   */
  @Get('batch/:id')
  async getBatchItems(@Query('id') id: string) {
    try {
      const batchId = parseInt(id);
      if (isNaN(batchId)) {
        return {
          code: 400,
          msg: '参数错误：无效的批次ID',
          data: null,
        };
      }

      const items = await this.yaoxieService.getItemsByBatchId(batchId);
      return {
        code: 200,
        msg: '查询成功',
        data: items,
      };
    } catch (error) {
      console.error('获取批次物品失败:', error);
      return {
        code: 500,
        msg: '服务器内部错误',
        data: null,
      };
    }
  }

  /**
   * 获取物品详情
   * GET /api/yaoxie/detail/:id
   */
  @Get('detail')
  async getDetail(@Query('id') id: string) {
    try {
      const itemId = parseInt(id);
      if (isNaN(itemId)) {
        return {
          code: 400,
          msg: '参数错误：无效的物品ID',
          data: null,
        };
      }

      const item = await this.yaoxieService.getItemDetail(itemId);
      if (!item) {
        return {
          code: 404,
          msg: '未找到该物品',
          data: null,
        };
      }

      return {
        code: 200,
        msg: '查询成功',
        data: item,
      };
    } catch (error) {
      console.error('获取物品详情失败:', error);
      return {
        code: 500,
        msg: '服务器内部错误',
        data: null,
      };
    }
  }
}
