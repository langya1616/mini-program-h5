import { Controller, Get, Post, Delete, Body, Headers, Param } from '@nestjs/common';
import { KnowledgeService } from './knowledge.service';

@Controller('knowledge')
export class KnowledgeController {
  constructor(private readonly knowledgeService: KnowledgeService) {}

  @Get('update-date')
  async getUpdateDate() {
    const date = await this.knowledgeService.getUpdateDate();
    return {
      code: 200,
      msg: 'success',
      data: {
        updateDate: date
      }
    };
  }

  @Post('update-date')
  async setUpdateDate(@Body() body: { description?: string }) {
    const date = await this.knowledgeService.setUpdateDate(body.description);
    return {
      code: 200,
      msg: 'success',
      data: {
        updateDate: date
      }
    };
  }

  @Get('category-counts')
  async getCategoryCounts() {
    const counts = await this.knowledgeService.getCategoryCounts();
    return {
      code: 200,
      msg: 'success',
      data: counts
    };
  }

  @Get('tech-documents')
  async getTechDocuments() {
    const documents = await this.knowledgeService.getTechDocuments();
    return {
      code: 200,
      msg: 'success',
      data: documents
    };
  }

  // 提交分享内容
  @Post('share')
  async submitShare(
    @Body() body: {
      type: 'file' | 'link';
      category: 'courseware' | 'tech';
      title: string;
      description: string;
      fileName?: string;
      fileUrl?: string;
      linkUrl?: string;
    },
    @Headers('authorization') authorization?: string
  ) {
    // 验证token
    if (!authorization) {
      return {
        code: 401,
        msg: '请先登录',
        data: null
      };
    }

    const token = authorization.replace('Bearer ', '');
    const userId = await this.knowledgeService.verifyToken(token);
    
    if (!userId) {
      return {
        code: 401,
        msg: '登录已过期，请重新登录',
        data: null
      };
    }

    // 验证必填字段
    if (!body.title || !body.description) {
      return {
        code: 400,
        msg: '标题和描述不能为空',
        data: null
      };
    }

    if (body.type === 'file' && !body.fileUrl) {
      return {
        code: 400,
        msg: '请上传文件',
        data: null
      };
    }

    if (body.type === 'link' && !body.linkUrl) {
      return {
        code: 400,
        msg: '请输入链接地址',
        data: null
      };
    }

    try {
      await this.knowledgeService.submitShare(userId, body);
      return {
        code: 200,
        msg: '提交成功，等待审核',
        data: null
      };
    } catch (error) {
      console.error('提交分享失败:', error);
      return {
        code: 500,
        msg: '提交失败，请重试',
        data: null
      };
    }
  }

  // 获取用户分享列表
  @Get('my-shares')
  async getMyShares(@Headers('authorization') authorization?: string) {
    if (!authorization) {
      return {
        code: 401,
        msg: '请先登录',
        data: null
      };
    }

    const token = authorization.replace('Bearer ', '');
    const userId = await this.knowledgeService.verifyToken(token);
    
    if (!userId) {
      return {
        code: 401,
        msg: '登录已过期，请重新登录',
        data: null
      };
    }

    const shares = await this.knowledgeService.getUserShares(userId);
    return {
      code: 200,
      msg: 'success',
      data: shares
    };
  }

  // 获取待审核/全部分享列表（管理员）
  @Get('shares')
  async getShares(
    @Headers('authorization') authorization?: string
  ) {
    if (!authorization) {
      return {
        code: 401,
        msg: '请先登录',
        data: null
      };
    }

    const token = authorization.replace('Bearer ', '');
    const userId = await this.knowledgeService.verifyToken(token);
    
    if (!userId) {
      return {
        code: 401,
        msg: '登录已过期，请重新登录',
        data: null
      };
    }

    // 验证是否为管理员
    const isAdmin = await this.knowledgeService.isAdmin(userId);
    if (!isAdmin) {
      return {
        code: 403,
        msg: '无权限访问，仅管理员可审核',
        data: null
      };
    }

    const shares = await this.knowledgeService.getAllShares();
    return {
      code: 200,
      msg: 'success',
      data: shares
    };
  }

  // 通过审核（管理员）
  @Post('shares/:id/approve')
  async approveShare(
    @Param('id') id: string,
    @Headers('authorization') authorization?: string
  ) {
    if (!authorization) {
      return {
        code: 401,
        msg: '请先登录',
        data: null
      };
    }

    const token = authorization.replace('Bearer ', '');
    const userId = await this.knowledgeService.verifyToken(token);
    
    if (!userId) {
      return {
        code: 401,
        msg: '登录已过期，请重新登录',
        data: null
      };
    }

    // 验证是否为管理员
    const isAdmin = await this.knowledgeService.isAdmin(userId);
    if (!isAdmin) {
      return {
        code: 403,
        msg: '无权限操作，仅管理员可审核',
        data: null
      };
    }

    try {
      await this.knowledgeService.approveShare(parseInt(id));
      return {
        code: 200,
        msg: '审核通过',
        data: null
      };
    } catch (error) {
      console.error('审核失败:', error);
      return {
        code: 500,
        msg: '审核失败',
        data: null
      };
    }
  }

  // 拒绝审核（管理员）
  @Post('shares/:id/reject')
  async rejectShare(
    @Param('id') id: string,
    @Body() body: { reason: string },
    @Headers('authorization') authorization?: string
  ) {
    if (!authorization) {
      return {
        code: 401,
        msg: '请先登录',
        data: null
      };
    }

    const token = authorization.replace('Bearer ', '');
    const userId = await this.knowledgeService.verifyToken(token);
    
    if (!userId) {
      return {
        code: 401,
        msg: '登录已过期，请重新登录',
        data: null
      };
    }

    // 验证是否为管理员
    const isAdmin = await this.knowledgeService.isAdmin(userId);
    if (!isAdmin) {
      return {
        code: 403,
        msg: '无权限操作，仅管理员可审核',
        data: null
      };
    }

    try {
      await this.knowledgeService.rejectShare(parseInt(id), body.reason);
      return {
        code: 200,
        msg: '已拒绝',
        data: null
      };
    } catch (error) {
      console.error('拒绝失败:', error);
      return {
        code: 500,
        msg: '操作失败',
        data: null
      };
    }
  }

  // 取消审核（管理员）- 将已通过的内容重新变为待审核
  @Post('shares/:id/cancel')
  async cancelApproval(
    @Param('id') id: string,
    @Headers('authorization') authorization?: string
  ) {
    if (!authorization) {
      return {
        code: 401,
        msg: '请先登录',
        data: null
      };
    }

    const token = authorization.replace('Bearer ', '');
    const userId = await this.knowledgeService.verifyToken(token);
    
    if (!userId) {
      return {
        code: 401,
        msg: '登录已过期，请重新登录',
        data: null
      };
    }

    // 验证是否为管理员
    const isAdmin = await this.knowledgeService.isAdmin(userId);
    if (!isAdmin) {
      return {
        code: 403,
        msg: '无权限操作，仅管理员可操作',
        data: null
      };
    }

    try {
      await this.knowledgeService.cancelApproval(parseInt(id));
      return {
        code: 200,
        msg: '已取消审核',
        data: null
      };
    } catch (error) {
      console.error('取消审核失败:', error);
      return {
        code: 500,
        msg: '操作失败',
        data: null
      };
    }
  }

  // 删除知识库内容（管理员）- 支持删除所有知识库表的数据
  @Delete('items/:id')
  async deleteKnowledgeItem(
    @Param('id') id: string,
    @Headers('authorization') authorization?: string
  ) {
    if (!authorization) {
      return {
        code: 401,
        msg: '请先登录',
        data: null
      };
    }

    const token = authorization.replace('Bearer ', '');
    const userId = await this.knowledgeService.verifyToken(token);
    
    if (!userId) {
      return {
        code: 401,
        msg: '登录已过期，请重新登录',
        data: null
      };
    }

    // 验证是否为管理员
    const isAdmin = await this.knowledgeService.isAdmin(userId);
    if (!isAdmin) {
      return {
        code: 403,
        msg: '无权限操作，仅管理员可操作',
        data: null
      };
    }

    try {
      await this.knowledgeService.deleteKnowledgeItem(id);
      return {
        code: 200,
        msg: '删除成功',
        data: null
      };
    } catch (error) {
      console.error('删除失败:', error);
      return {
        code: 500,
        msg: '删除失败',
        data: null
      };
    }
  }

  // 删除分享内容（管理员）- 保留旧接口兼容性
  @Delete('shares/:id')
  async deleteShare(
    @Param('id') id: string,
    @Headers('authorization') authorization?: string
  ) {
    if (!authorization) {
      return {
        code: 401,
        msg: '请先登录',
        data: null
      };
    }

    const token = authorization.replace('Bearer ', '');
    const userId = await this.knowledgeService.verifyToken(token);
    
    if (!userId) {
      return {
        code: 401,
        msg: '登录已过期，请重新登录',
        data: null
      };
    }

    // 验证是否为管理员
    const isAdmin = await this.knowledgeService.isAdmin(userId);
    if (!isAdmin) {
      return {
        code: 403,
        msg: '无权限操作，仅管理员可操作',
        data: null
      };
    }

    try {
      await this.knowledgeService.deleteShare(parseInt(id));
      return {
        code: 200,
        msg: '删除成功',
        data: null
      };
    } catch (error) {
      console.error('删除失败:', error);
      return {
        code: 500,
        msg: '删除失败',
        data: null
      };
    }
  }

  // ==================== 统计相关接口 ====================

  // 获取单个文件的统计数据
  @Get('stats/:category/:itemId')
  async getStats(
    @Param('category') category: string,
    @Param('itemId') itemId: string
  ) {
    const stats = await this.knowledgeService.getStats(category, itemId);
    return {
      code: 200,
      msg: 'success',
      data: stats
    };
  }

  // 批量获取统计数据
  @Post('stats/batch')
  async getBatchStats(@Body() body: { category: string; itemIds: string[] }) {
    if (!body.category || !body.itemIds || !Array.isArray(body.itemIds)) {
      return {
        code: 400,
        msg: '参数错误',
        data: null
      };
    }

    const stats = await this.knowledgeService.getBatchStats(body.category, body.itemIds);
    return {
      code: 200,
      msg: 'success',
      data: stats
    };
  }

  // 增加观看次数
  @Post('stats/:category/:itemId/view')
  async incrementViews(
    @Param('category') category: string,
    @Param('itemId') itemId: string
  ) {
    const stats = await this.knowledgeService.incrementViews(category, itemId);
    return {
      code: 200,
      msg: 'success',
      data: stats
    };
  }

  // 增加下载次数
  @Post('stats/:category/:itemId/download')
  async incrementDownloads(
    @Param('category') category: string,
    @Param('itemId') itemId: string
  ) {
    const stats = await this.knowledgeService.incrementDownloads(category, itemId);
    return {
      code: 200,
      msg: 'success',
      data: stats
    };
  }
}
