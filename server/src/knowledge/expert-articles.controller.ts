import { Controller, Get, Post, Put, Delete, Query, Param, Body } from '@nestjs/common';
import { ExpertArticlesService, EXPERT_SOURCES } from './expert-articles.service';

@Controller('expert-articles')
export class ExpertArticlesController {
  constructor(private readonly expertArticlesService: ExpertArticlesService) {}

  /**
   * 获取公众号来源列表
   * GET /api/expert-articles/sources
   */
  @Get('sources')
  getSources() {
    return {
      code: 200,
      msg: 'success',
      data: EXPERT_SOURCES
    };
  }

  /**
   * 获取文章列表
   * GET /api/expert-articles
   * Query params: source, date
   */
  @Get()
  async getArticles(
    @Query('source') source?: string,
    @Query('date') date?: string
  ) {
    console.log('[GET /api/expert-articles] source:', source, 'date:', date);
    return await this.expertArticlesService.getArticles(source, date);
  }

  /**
   * 按来源分组获取文章
   * GET /api/expert-articles/grouped
   * Query params: date
   */
  @Get('grouped')
  async getArticlesBySource(@Query('date') date?: string) {
    console.log('[GET /api/expert-articles/grouped] date:', date);
    return await this.expertArticlesService.getArticlesBySource(date);
  }

  /**
   * 获取有文章的日期列表
   * GET /api/expert-articles/dates
   */
  @Get('dates')
  async getAvailableDates() {
    console.log('[GET /api/expert-articles/dates]');
    return await this.expertArticlesService.getAvailableDates();
  }

  /**
   * 获取文章统计
   * GET /api/expert-articles/stats
   */
  @Get('stats')
  async getStats() {
    console.log('[GET /api/expert-articles/stats]');
    return await this.expertArticlesService.getStats();
  }

  /**
   * 添加文章（管理员操作）
   * POST /api/expert-articles
   * Body: { source, title, url, publishDate?, author? }
   */
  @Post()
  async addArticle(
    @Body() body: { source: string; title: string; url: string; publishDate?: string; author?: string }
  ) {
    console.log('[POST /api/expert-articles] body:', body);
    return await this.expertArticlesService.addArticle(body);
  }

  /**
   * 批量添加文章（管理员操作）
   * POST /api/expert-articles/batch
   * Body: { articles: Array<{ source, title, url, publishDate?, author? }> }
   */
  @Post('batch')
  async addArticles(
    @Body() body: { articles: Array<{ source: string; title: string; url: string; publishDate?: string; author?: string }> }
  ) {
    console.log('[POST /api/expert-articles/batch] articles count:', body.articles?.length);
    return await this.expertArticlesService.addArticles(body.articles || []);
  }

  /**
   * 更新文章（管理员操作）
   * PUT /api/expert-articles/:id
   * Body: { source?, title?, url?, publishDate?, author? }
   */
  @Put(':id')
  async updateArticle(
    @Param('id') id: string,
    @Body() body: { source?: string; title?: string; url?: string; publishDate?: string; author?: string }
  ) {
    console.log('[PUT /api/expert-articles/:id] id:', id, 'body:', body);
    return await this.expertArticlesService.updateArticle(parseInt(id), body);
  }

  /**
   * 删除文章（管理员操作）
   * DELETE /api/expert-articles/:id
   */
  @Delete(':id')
  async deleteArticle(@Param('id') id: string) {
    console.log('[DELETE /api/expert-articles/:id] id:', id);
    return await this.expertArticlesService.deleteArticle(parseInt(id));
  }
}
