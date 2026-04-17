import { Controller, Get, Post, Put, Delete, Body, Query, Headers, Param } from '@nestjs/common';
import { IndustryService } from './industry.service';

@Controller('industry')
export class IndustryController {
  constructor(private readonly industryService: IndustryService) {}

  /**
   * 获取各分类的数量统计
   */
  @Get('stats')
  async getCategoryStats() {
    return await this.industryService.getCategoryStats();
  }

  /**
   * 获取产业链合作信息列表
   */
  @Get('posts')
  async getPosts(@Query('category') category?: string) {
    return await this.industryService.getPosts(category);
  }

  /**
   * 获取用户发布的合作信息列表
   */
  @Get('user/posts')
  async getUserPosts(@Headers('authorization') auth: string) {
    if (!auth) {
      return {
        code: 401,
        msg: '请先登录',
        data: null
      };
    }

    try {
      const userId = parseInt(Buffer.from(auth, 'base64').toString().split('_')[0]);
      return await this.industryService.getUserPosts(userId);
    } catch (error) {
      return {
        code: 401,
        msg: '授权失败',
        data: null
      };
    }
  }

  /**
   * 获取产业链合作信息详情
   */
  @Get('posts/:id')
  async getPostDetail(@Param('id') id: string) {
    return await this.industryService.getPostDetail(parseInt(id));
  }

  /**
   * 发布产业链合作信息
   */
  @Post('posts')
  async createPost(
    @Headers('authorization') auth: string,
    @Body() body: {
      category: string;
      title: string;
      content: string;
      companyName?: string;
      contactName: string;
      contactPhone: string;
      photoUrl?: string;
    }
  ) {
    if (!auth) {
      return {
        code: 401,
        msg: '请先登录',
        data: null
      };
    }

    try {
      const userId = parseInt(Buffer.from(auth, 'base64').toString().split('_')[0]);
      return await this.industryService.createPost(userId, body);
    } catch (error) {
      return {
        code: 401,
        msg: '授权失败',
        data: null
      };
    }
  }

  /**
   * 更新合作信息
   */
  @Put('posts/:id')
  async updatePost(
    @Headers('authorization') auth: string,
    @Param('id') id: string,
    @Body() body: {
      category: string;
      title: string;
      content: string;
      companyName?: string;
      contactName: string;
      contactPhone: string;
      photoUrl?: string;
    }
  ) {
    if (!auth) {
      return {
        code: 401,
        msg: '请先登录',
        data: null
      };
    }

    try {
      const userId = parseInt(Buffer.from(auth, 'base64').toString().split('_')[0]);
      return await this.industryService.updatePost(userId, parseInt(id), body);
    } catch (error) {
      return {
        code: 401,
        msg: '授权失败',
        data: null
      };
    }
  }

  /**
   * 删除合作信息
   */
  @Delete('posts/:id')
  async deletePost(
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
      const userId = parseInt(Buffer.from(auth, 'base64').toString().split('_')[0]);
      return await this.industryService.deletePost(userId, parseInt(id));
    } catch (error) {
      return {
        code: 401,
        msg: '授权失败',
        data: null
      };
    }
  }

  /**
   * 获取所有合作信息（管理员专用）
   */
  @Get('admin/posts')
  async getAllPosts(
    @Headers('authorization') auth: string,
    @Query('status') status?: string
  ) {
    if (!auth) {
      return {
        code: 401,
        msg: '请先登录',
        data: null
      };
    }

    try {
      const userId = parseInt(Buffer.from(auth, 'base64').toString().split('_')[0]);

      // 检查是否为管理员
      const userResult = await this.industryService['pool'].query(
        'SELECT role FROM users WHERE id = $1',
        [userId]
      );

      if (userResult.rows.length === 0 || userResult.rows[0].role !== 'admin') {
        return {
          code: 403,
          msg: '无权访问',
          data: null
        };
      }

      return await this.industryService.getAllPosts(status);
    } catch (error) {
      return {
        code: 401,
        msg: '授权失败',
        data: null
      };
    }
  }

  /**
   * 获取留言列表
   */
  @Get('posts/:id/comments')
  async getComments(@Param('id') id: string) {
    return await this.industryService.getComments(parseInt(id));
  }

  /**
   * 发表留言
   */
  @Post('posts/:id/comments')
  async createComment(
    @Headers('authorization') auth: string,
    @Param('id') id: string,
    @Body() body: { content: string }
  ) {
    if (!auth) {
      return {
        code: 401,
        msg: '请先登录',
        data: null
      };
    }

    try {
      const token = auth.replace('Bearer ', '');
      const userId = parseInt(Buffer.from(token, 'base64').toString().split('_')[0]);
      
      if (isNaN(userId)) {
        return {
          code: 401,
          msg: '授权失败',
          data: null
        };
      }
      
      return await this.industryService.createComment(userId, parseInt(id), body.content);
    } catch (error) {
      console.error('发表留言授权失败:', error);
      return {
        code: 401,
        msg: '授权失败',
        data: null
      };
    }
  }

  /**
   * 获取点赞/踩统计
   */
  @Get('posts/:id/likes')
  async getLikes(@Param('id') id: string) {
    return await this.industryService.getLikes(parseInt(id));
  }

  /**
   * 点赞/踩
   */
  @Post('posts/:id/likes')
  async toggleLike(
    @Headers('authorization') auth: string,
    @Param('id') id: string,
    @Body() body: { type: 'like' | 'dislike' }
  ) {
    if (!auth) {
      return {
        code: 401,
        msg: '请先登录',
        data: null
      };
    }

    try {
      const token = auth.replace('Bearer ', '');
      const userId = parseInt(Buffer.from(token, 'base64').toString().split('_')[0]);
      
      if (isNaN(userId)) {
        return {
          code: 401,
          msg: '授权失败',
          data: null
        };
      }
      
      return await this.industryService.toggleLike(userId, parseInt(id), body.type);
    } catch (error) {
      console.error('点赞授权失败:', error);
      return {
        code: 401,
        msg: '授权失败',
        data: null
      };
    }
  }
}
