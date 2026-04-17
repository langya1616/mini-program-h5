import { Controller, Post, Get, Put, Delete, Body, Query, Headers, Param } from '@nestjs/common';
import { SuggestionsService } from './suggestions.service';

@Controller('suggestions')
export class SuggestionsController {
  constructor(private readonly suggestionsService: SuggestionsService) {}

  /**
   * 提交建议留言
   */
  @Post()
  async submitSuggestion(
    @Headers('authorization') auth: string,
    @Body() body: { content: string; link?: string }
  ) {
    if (!auth) {
      return {
        code: 401,
        msg: '请先登录',
        data: null
      };
    }

    try {
      const decoded = Buffer.from(auth, 'base64').toString();
      const userIdStr = decoded.split('_')[0];
      const userId = parseInt(userIdStr);

      if (isNaN(userId) || userId <= 0) {
        return {
          code: 401,
          msg: '授权失败',
          data: null
        };
      }

      return await this.suggestionsService.submitSuggestion(userId, body.content, body.link);
    } catch (error) {
      return {
        code: 401,
        msg: '授权失败',
        data: null
      };
    }
  }

  /**
   * 获取留言列表（仅管理员）
   */
  @Get()
  async getSuggestions(
    @Headers('authorization') auth: string,
    @Query('page') page: string = '1',
    @Query('pageSize') pageSize: string = '20'
  ) {
    if (!auth) {
      return {
        code: 401,
        msg: '请先登录',
        data: null
      };
    }

    try {
      const decoded = Buffer.from(auth, 'base64').toString();
      const userIdStr = decoded.split('_')[0];
      const userId = parseInt(userIdStr);

      if (isNaN(userId) || userId <= 0) {
        return {
          code: 401,
          msg: '授权失败',
          data: null
        };
      }

      return await this.suggestionsService.getSuggestions(
        userId,
        parseInt(page) || 1,
        parseInt(pageSize) || 20
      );
    } catch (error) {
      return {
        code: 401,
        msg: '授权失败',
        data: null
      };
    }
  }

  /**
   * 标记留言为已读
   */
  @Put(':id/read')
  async markAsRead(
    @Headers('authorization') auth: string,
    @Param('id') id: string
  ) {
    if (!auth) {
      return {
        code: 401,
        msg: '请先登录',
        data: null
      };
    }

    try {
      const decoded = Buffer.from(auth, 'base64').toString();
      const userIdStr = decoded.split('_')[0];
      const userId = parseInt(userIdStr);

      if (isNaN(userId) || userId <= 0) {
        return {
          code: 401,
          msg: '授权失败',
          data: null
        };
      }

      return await this.suggestionsService.markAsRead(userId, parseInt(id));
    } catch (error) {
      return {
        code: 401,
        msg: '授权失败',
        data: null
      };
    }
  }

  /**
   * 获取未读留言数量
   */
  @Get('unread-count')
  async getUnreadCount(@Headers('authorization') auth: string) {
    if (!auth) {
      return {
        code: 200,
        msg: 'success',
        data: { count: 0 }
      };
    }

    try {
      const decoded = Buffer.from(auth, 'base64').toString();
      const userIdStr = decoded.split('_')[0];
      const userId = parseInt(userIdStr);

      if (isNaN(userId) || userId <= 0) {
        return {
          code: 200,
          msg: 'success',
          data: { count: 0 }
        };
      }

      return await this.suggestionsService.getUnreadCount(userId);
    } catch (error) {
      return {
        code: 200,
        msg: 'success',
        data: { count: 0 }
      };
    }
  }

  /**
   * 删除留言（仅管理员）
   */
  @Delete(':id')
  async deleteSuggestion(
    @Headers('authorization') auth: string,
    @Param('id') id: string
  ) {
    if (!auth) {
      return {
        code: 401,
        msg: '请先登录',
        data: null
      };
    }

    try {
      const decoded = Buffer.from(auth, 'base64').toString();
      const userIdStr = decoded.split('_')[0];
      const userId = parseInt(userIdStr);

      if (isNaN(userId) || userId <= 0) {
        return {
          code: 401,
          msg: '授权失败',
          data: null
        };
      }

      return await this.suggestionsService.deleteSuggestion(userId, parseInt(id));
    } catch (error) {
      return {
        code: 401,
        msg: '授权失败',
        data: null
      };
    }
  }
}
