import { Controller, Get, Post, Put, Delete, Body, Headers, Param, ParseIntPipe } from '@nestjs/common';
import { InquiryService } from './inquiry.service';

@Controller('inquiry')
export class InquiryController {
  constructor(private readonly inquiryService: InquiryService) {}

  // 提交询价（采购商对供应信息询价）
  @Post('submit')
  async submitInquiry(
    @Body() body: {
      post_id: number;
      herb_name: string;
      specification?: string;
      inquiry_quantity: number;
      inquiry_unit?: string;
      budget_price?: number;
      delivery_time?: string;
      contact_person: string;
      contact_phone: string;
      contact_wechat?: string;
      description?: string;
    },
    @Headers('authorization') authorization?: string
  ) {
    try {
      const userId = await this.inquiryService.verifyUser(authorization);
      if (!userId) {
        return {
          code: 401,
          msg: '请先登录',
          data: null
        };
      }

      const inquiry = await this.inquiryService.submitInquiry(userId, body);
      return {
        code: 200,
        msg: '询价提交成功',
        data: inquiry
      };
    } catch (error) {
      console.error('提交询价失败:', error);
      return {
        code: 500,
        msg: error.message || '询价提交失败',
        data: null
      };
    }
  }

  // 获取发出的询价
  @Get('sent')
  async getSentInquiries(@Headers('authorization') authorization?: string) {
    try {
      const userId = await this.inquiryService.verifyUser(authorization);
      if (!userId) {
        return {
          code: 401,
          msg: '请先登录',
          data: null
        };
      }

      const inquiries = await this.inquiryService.getSentInquiries(userId);
      return {
        code: 200,
        msg: 'success',
        data: inquiries
      };
    } catch (error) {
      console.error('获取发出询价失败:', error);
      return {
        code: 500,
        msg: '获取失败',
        data: null
      };
    }
  }

  // 获取收到的询价
  @Get('received')
  async getReceivedInquiries(@Headers('authorization') authorization?: string) {
    try {
      const userId = await this.inquiryService.verifyUser(authorization);
      if (!userId) {
        return {
          code: 401,
          msg: '请先登录',
          data: null
        };
      }

      const inquiries = await this.inquiryService.getReceivedInquiries(userId);
      return {
        code: 200,
        msg: 'success',
        data: inquiries
      };
    } catch (error) {
      console.error('获取收到询价失败:', error);
      return {
        code: 500,
        msg: '获取失败',
        data: null
      };
    }
  }

  // 获取询价详情
  @Get(':id')
  async getInquiryById(
    @Param('id', ParseIntPipe) id: number,
    @Headers('authorization') authorization?: string
  ) {
    try {
      const userId = await this.inquiryService.verifyUser(authorization);
      if (!userId) {
        return {
          code: 401,
          msg: '请先登录',
          data: null
        };
      }

      const inquiry = await this.inquiryService.getInquiryById(id);
      if (!inquiry) {
        return {
          code: 404,
          msg: '询价不存在',
          data: null
        };
      }

      return {
        code: 200,
        msg: 'success',
        data: inquiry
      };
    } catch (error) {
      console.error('获取询价详情失败:', error);
      return {
        code: 500,
        msg: '获取失败',
        data: null
      };
    }
  }

  // 接受/拒绝询价
  @Put(':id/status')
  async updateInquiryStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { status: 'accepted' | 'rejected' },
    @Headers('authorization') authorization?: string
  ) {
    try {
      const userId = await this.inquiryService.verifyUser(authorization);
      if (!userId) {
        return {
          code: 401,
          msg: '请先登录',
          data: null
        };
      }

      const inquiry = await this.inquiryService.updateInquiryStatus(userId, id, body.status);
      if (!inquiry) {
        return {
          code: 403,
          msg: '无权操作此询价',
          data: null
        };
      }

      return {
        code: 200,
        msg: body.status === 'accepted' ? '已接受询价' : '已拒绝询价',
        data: inquiry
      };
    } catch (error) {
      console.error('更新询价状态失败:', error);
      return {
        code: 500,
        msg: '操作失败',
        data: null
      };
    }
  }

  // 删除询价
  @Delete(':id')
  async deleteInquiry(
    @Param('id', ParseIntPipe) id: number,
    @Headers('authorization') authorization?: string
  ) {
    try {
      const userId = await this.inquiryService.verifyUser(authorization);
      if (!userId) {
        return {
          code: 401,
          msg: '请先登录',
          data: null
        };
      }

      const result = await this.inquiryService.deleteInquiry(userId, id);
      if (!result) {
        return {
          code: 403,
          msg: '无权删除此询价',
          data: null
        };
      }

      return {
        code: 200,
        msg: '删除成功',
        data: null
      };
    } catch (error) {
      console.error('删除询价失败:', error);
      return {
        code: 500,
        msg: '删除失败',
        data: null
      };
    }
  }
}
