import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { MarketService } from './market.service';
import { TasksService } from '../tasks/tasks.service';

@Controller('market')
export class MarketController {
  constructor(
    private readonly marketService: MarketService,
    private readonly tasksService: TasksService
  ) {}

  // 获取市场价格数据
  @Get('market-prices')
  async getMarketPrices() {
    console.log('[MarketController] 获取市场价格数据')
    const data = await this.marketService.getMarketPrices()
    return {
      code: 200,
      msg: '获取成功',
      data
    }
  }

  // 获取产地价格数据
  @Get('origin-prices')
  async getOriginPrices() {
    console.log('[MarketController] 获取产地价格数据')
    const data = await this.marketService.getOriginPrices()
    return {
      code: 200,
      msg: '获取成功',
      data
    }
  }

  // 搜索药材价格
  @Post('search')
  async searchPrice(@Body() body: { keyword: string }) {
    console.log('[MarketController] 搜索药材价格:', body.keyword)
    const data = await this.marketService.searchPrice(body.keyword)
    return {
      code: 200,
      msg: '查询成功',
      data
    }
  }

  // 获取历史价格数据
  @Get('history')
  async getHistoryPrices(
    @Query('herbName') herbName: string,
    @Query('spec') spec?: string,
    @Query('market') market?: string
  ) {
    console.log('[MarketController] 获取历史价格:', { herbName, spec, market })
    
    if (!herbName) {
      return {
        code: 400,
        msg: '药材名称不能为空',
        data: null
      }
    }

    const data = await this.marketService.getHistoryPrices(herbName, spec, market)
    
    if (!data) {
      return {
        code: 404,
        msg: '未找到历史价格数据',
        data: null
      }
    }

    return {
      code: 200,
      msg: '获取成功',
      data
    }
  }

  // 获取涨幅榜
  @Get('top-gainers')
  async getTopGainers() {
    console.log('[MarketController] 获取涨幅榜')
    const data = await this.marketService.getTopGainers()
    return {
      code: 200,
      msg: '获取成功',
      data
    }
  }

  // 获取跌幅榜
  @Get('top-losers')
  async getTopLosers() {
    console.log('[MarketController] 获取跌幅榜')
    const data = await this.marketService.getTopLosers()
    return {
      code: 200,
      msg: '获取成功',
      data
    }
  }

  // 手动触发价格爬取（用于测试或管理员手动更新）
  @Post('crawl-prices')
  async crawlPrices() {
    console.log('[MarketController] 手动触发价格爬取')
    try {
      const result = await this.tasksService.manualCrawlPrices()
      return {
        code: 200,
        msg: result.message,
        data: {
          marketCount: result.marketCount,
          originCount: result.originCount
        }
      }
    } catch (error) {
      console.error('[MarketController] 价格爬取失败:', error)
      return {
        code: 500,
        msg: '爬取失败',
        data: null
      }
    }
  }
}
