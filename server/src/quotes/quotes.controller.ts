import { Controller, Get, Post, Put, Delete, Body, Headers, Param, ParseIntPipe } from '@nestjs/common';
import { QuotesService } from './quotes.service';

@Controller('quotes')
export class QuotesController {
  constructor(private readonly quotesService: QuotesService) {}

  // 提交报价（供应商报价给采购商）
  @Post('submit')
  async submitQuote(
    @Body() body: {
      post_id: number;
      herb_name: string;
      specification?: string;
      quote_price: number;
      quote_quantity: number;
      quote_unit?: string;
      contact_person: string;
      contact_phone: string;
      contact_wechat?: string;
      description?: string;
      photos?: string[];
    },
    @Headers('authorization') authorization?: string
  ) {
    try {
      const userId = await this.quotesService.verifyUser(authorization);
      if (!userId) {
        return {
          code: 401,
          msg: '请先登录',
          data: null
        };
      }

      const quote = await this.quotesService.submitQuote(userId, body);
      return {
        code: 200,
        msg: '报价提交成功',
        data: quote
      };
    } catch (error) {
      console.error('提交报价失败:', error);
      return {
        code: 500,
        msg: error.message || '报价提交失败',
        data: null
      };
    }
  }

  // 获取发出的报价
  @Get('sent')
  async getSentQuotes(@Headers('authorization') authorization?: string) {
    try {
      const userId = await this.quotesService.verifyUser(authorization);
      if (!userId) {
        return {
          code: 401,
          msg: '请先登录',
          data: null
        };
      }

      const quotes = await this.quotesService.getSentQuotes(userId);
      return {
        code: 200,
        msg: 'success',
        data: quotes
      };
    } catch (error) {
      console.error('获取发出报价失败:', error);
      return {
        code: 500,
        msg: '获取失败',
        data: null
      };
    }
  }

  // 获取收到的报价
  @Get('received')
  async getReceivedQuotes(@Headers('authorization') authorization?: string) {
    try {
      const userId = await this.quotesService.verifyUser(authorization);
      if (!userId) {
        return {
          code: 401,
          msg: '请先登录',
          data: null
        };
      }

      const quotes = await this.quotesService.getReceivedQuotes(userId);
      return {
        code: 200,
        msg: 'success',
        data: quotes
      };
    } catch (error) {
      console.error('获取收到报价失败:', error);
      return {
        code: 500,
        msg: '获取失败',
        data: null
      };
    }
  }

  // 获取报价详情
  @Get(':id')
  async getQuoteById(
    @Param('id', ParseIntPipe) id: number,
    @Headers('authorization') authorization?: string
  ) {
    try {
      const userId = await this.quotesService.verifyUser(authorization);
      if (!userId) {
        return {
          code: 401,
          msg: '请先登录',
          data: null
        };
      }

      const quote = await this.quotesService.getQuoteById(id);
      if (!quote) {
        return {
          code: 404,
          msg: '报价不存在',
          data: null
        };
      }

      return {
        code: 200,
        msg: 'success',
        data: quote
      };
    } catch (error) {
      console.error('获取报价详情失败:', error);
      return {
        code: 500,
        msg: '获取失败',
        data: null
      };
    }
  }

  // 创建报价
  @Post()
  async createQuote(
    @Body() body: {
      trading_post_id: number;
      price: number;
      quantity?: number;
      unit?: string;
      description?: string;
      contact_person: string;
      contact_phone: string;
    },
    @Headers('authorization') authorization?: string
  ) {
    try {
      const userId = await this.quotesService.verifyUser(authorization);
      if (!userId) {
        return {
          code: 401,
          msg: '请先登录',
          data: null
        };
      }

      const quote = await this.quotesService.createQuote(userId, body);
      return {
        code: 200,
        msg: '报价发送成功',
        data: quote
      };
    } catch (error) {
      console.error('创建报价失败:', error);
      return {
        code: 500,
        msg: '报价发送失败',
        data: null
      };
    }
  }

  // 接受/拒绝报价
  @Put(':id/status')
  async updateQuoteStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { status: 'accepted' | 'rejected' },
    @Headers('authorization') authorization?: string
  ) {
    try {
      const userId = await this.quotesService.verifyUser(authorization);
      if (!userId) {
        return {
          code: 401,
          msg: '请先登录',
          data: null
        };
      }

      const quote = await this.quotesService.updateQuoteStatus(userId, id, body.status);
      if (!quote) {
        return {
          code: 403,
          msg: '无权操作此报价',
          data: null
        };
      }

      return {
        code: 200,
        msg: body.status === 'accepted' ? '已接受报价' : '已拒绝报价',
        data: quote
      };
    } catch (error) {
      console.error('更新报价状态失败:', error);
      return {
        code: 500,
        msg: '操作失败',
        data: null
      };
    }
  }

  // 删除报价
  @Delete(':id')
  async deleteQuote(
    @Param('id', ParseIntPipe) id: number,
    @Headers('authorization') authorization?: string
  ) {
    try {
      const userId = await this.quotesService.verifyUser(authorization);
      if (!userId) {
        return {
          code: 401,
          msg: '请先登录',
          data: null
        };
      }

      const result = await this.quotesService.deleteQuote(userId, id);
      if (!result) {
        return {
          code: 403,
          msg: '无权删除此报价',
          data: null
        };
      }

      return {
        code: 200,
        msg: '删除成功',
        data: null
      };
    } catch (error) {
      console.error('删除报价失败:', error);
      return {
        code: 500,
        msg: '删除失败',
        data: null
      };
    }
  }
}
