import { Controller, Get, Post, Put, Delete, Body, Query, Param, Headers, UnauthorizedException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { TradingService } from './trading.service';

@Controller('trading')
export class TradingController {
  constructor(private readonly tradingService: TradingService) {}

  // 创建采销信息（需要登录）
  @Post('posts')
  async createPost(@Body() body: any, @Headers('authorization') authorization?: string) {
    try {
      // 验证用户登录
      const userId = await this.tradingService.verifyUser(authorization);
      if (!userId) {
        return { code: 401, msg: '请先登录', data: null };
      }

      console.log('创建采销信息请求:', JSON.stringify(body, null, 2));
      console.log('【后端调试】body.photos:', body.photos);
      const post = await this.tradingService.createPost({ ...body, user_id: userId });
      console.log('【后端调试】创建结果photos:', post.photos);
      console.log('创建采销信息成功:', JSON.stringify(post, null, 2));
      return {
        code: 200,
        msg: '发布成功',
        data: post,
      };
    } catch (error) {
      console.error('创建采销信息失败:', error);
      return {
        code: 500,
        msg: '发布失败: ' + error.message,
        data: null,
      };
    }
  }

  // 查询采销信息列表（公开）- 添加/v2版本绕过缓存
  @Get('posts-v2')
  async getPostsV2(
    @Query('type') type?: string,
    @Query('herb_name') herb_name?: string,
    @Query('contact_person') contact_person?: string
  ) {
    try {
      console.log('查询采销信息请求[V2]，type:', type, 'herb_name:', herb_name, 'contact_person:', contact_person);
      const posts = await this.tradingService.getPosts(type, herb_name, contact_person);
      console.log('查询采销信息成功[V2]，数量:', posts.length);
      return {
        code: 200,
        msg: '查询成功',
        data: posts,
      };
    } catch (error) {
      console.error('查询采销信息失败:', error);
      return {
        code: 500,
        msg: '查询失败: ' + error.message,
        data: [],
      };
    }
  }

  // 查询用户自己发布的采销信息（需要登录）
  @Get('my-posts')
  async getMyPosts(
    @Headers('authorization') authorization?: string,
    @Query('type') type?: string
  ) {
    try {
      const userId = await this.tradingService.verifyUser(authorization);
      if (!userId) {
        return { code: 401, msg: '请先登录', data: null };
      }

      console.log('查询用户采销信息，user_id:', userId, 'type:', type);
      const posts = await this.tradingService.getPostsByUserId(userId, type);
      console.log('查询用户采销信息成功，数量:', posts.length);
      return {
        code: 200,
        msg: '查询成功',
        data: posts,
      };
    } catch (error) {
      console.error('查询用户采销信息失败:', error);
      return {
        code: 500,
        msg: '查询失败: ' + error.message,
        data: [],
      };
    }
  }

  // 更新采销信息（需要登录且是自己的，管理员可以修改所有）
  @Put('posts/:id')
  async updatePost(
    @Param('id') id: number,
    @Body() body: any,
    @Headers('authorization') authorization?: string
  ) {
    try {
      const userId = await this.tradingService.verifyUser(authorization);
      if (!userId) {
        return { code: 401, msg: '请先登录', data: null };
      }

      // 检查是否为管理员
      const isAdmin = await this.tradingService.isAdmin(userId);

      // 验证是否是自己的发布
      const post = await this.tradingService.getPostById(id);
      if (!post) {
        return { code: 404, msg: '信息不存在', data: null };
      }
      if (!isAdmin && post.user_id !== userId) {
        return { code: 403, msg: '无权修改此信息', data: null };
      }

      const updated = await this.tradingService.updatePost(id, body);
      console.log('更新采销信息成功:', id);
      return {
        code: 200,
        msg: '更新成功',
        data: updated,
      };
    } catch (error) {
      console.error('更新采销信息失败:', error);
      return {
        code: 500,
        msg: '更新失败: ' + error.message,
        data: null,
      };
    }
  }

  // 删除采销信息（需要登录且是自己的，管理员可以删除所有）
  @Delete('posts/:id')
  async deletePost(
    @Param('id') id: number,
    @Headers('authorization') authorization?: string
  ) {
    try {
      const userId = await this.tradingService.verifyUser(authorization);
      if (!userId) {
        return { code: 401, msg: '请先登录', data: null };
      }

      // 检查是否为管理员
      const isAdmin = await this.tradingService.isAdmin(userId);

      // 验证是否是自己的发布
      const post = await this.tradingService.getPostById(id);
      if (!post) {
        return { code: 404, msg: '信息不存在', data: null };
      }
      if (!isAdmin && post.user_id !== userId) {
        return { code: 403, msg: '无权删除此信息', data: null };
      }

      await this.tradingService.deletePost(id);
      console.log('删除采销信息成功:', id);
      return {
        code: 200,
        msg: '删除成功',
        data: null,
      };
    } catch (error) {
      console.error('删除采销信息失败:', error);
      return {
        code: 500,
        msg: '删除失败: ' + error.message,
        data: null,
      };
    }
  }

  // 更新采销信息状态（需要登录且是自己的，管理员可以修改所有）
  @Put('posts/:id/status')
  async updatePostStatus(
    @Param('id') id: number,
    @Body('status') status: string,
    @Headers('authorization') authorization?: string
  ) {
    try {
      const userId = await this.tradingService.verifyUser(authorization);
      if (!userId) {
        return { code: 401, msg: '请先登录', data: null };
      }

      // 检查是否为管理员
      const isAdmin = await this.tradingService.isAdmin(userId);

      // 验证状态值
      const validStatuses = ['pending', 'in_progress', 'completed', 'cancelled'];
      if (!validStatuses.includes(status)) {
        return { code: 400, msg: '无效的状态值', data: null };
      }

      // 验证是否是自己的发布
      const post = await this.tradingService.getPostById(id);
      if (!post) {
        return { code: 404, msg: '信息不存在', data: null };
      }
      if (!isAdmin && post.user_id !== userId) {
        return { code: 403, msg: '无权修改此信息', data: null };
      }

      const updated = await this.tradingService.updatePostStatus(id, status);
      console.log('更新采销信息状态成功:', id, status);
      return {
        code: 200,
        msg: '状态更新成功',
        data: updated,
      };
    } catch (error) {
      console.error('更新采销信息状态失败:', error);
      return {
        code: 500,
        msg: '状态更新失败: ' + error.message,
        data: null,
      };
    }
  }

  // 获取所有采销信息（管理员专用）
  @Get('admin/posts')
  async getAllPosts(
    @Headers('authorization') authorization?: string,
    @Query('status') status?: string
  ) {
    try {
      const userId = await this.tradingService.verifyUser(authorization);
      if (!userId) {
        return { code: 401, msg: '请先登录', data: null };
      }

      // 检查是否为管理员
      const isAdmin = await this.tradingService.isAdmin(userId);
      if (!isAdmin) {
        return { code: 403, msg: '无权访问', data: null };
      }

      const posts = await this.tradingService.getAllPosts(status);
      return {
        code: 200,
        msg: '查询成功',
        data: posts,
      };
    } catch (error) {
      console.error('获取所有采销信息失败:', error);
      return {
        code: 500,
        msg: '查询失败: ' + error.message,
        data: [],
      };
    }
  }

  // 软删除采销信息（管理员专用）
  @Delete('admin/posts/:id')
  async adminDeletePost(
    @Param('id') id: number,
    @Headers('authorization') authorization?: string
  ) {
    try {
      const userId = await this.tradingService.verifyUser(authorization);
      if (!userId) {
        return { code: 401, msg: '请先登录', data: null };
      }

      // 检查是否为管理员
      const isAdmin = await this.tradingService.isAdmin(userId);
      if (!isAdmin) {
        return { code: 403, msg: '无权操作', data: null };
      }

      const success = await this.tradingService.softDeletePost(id);
      if (success) {
        return { code: 200, msg: '删除成功', data: null };
      } else {
        return { code: 404, msg: '信息不存在', data: null };
      }
    } catch (error) {
      console.error('删除采销信息失败:', error);
      return {
        code: 500,
        msg: '删除失败: ' + error.message,
        data: null,
      };
    }
  }
}
