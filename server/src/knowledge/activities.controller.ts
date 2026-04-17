import { Controller, Get, Post, Delete, Param, Body } from '@nestjs/common';
import { ActivitiesService } from './activities.service';

@Controller('activities')
export class ActivitiesController {
  constructor(private readonly activitiesService: ActivitiesService) {}

  /**
   * 获取活动列表
   * GET /api/activities
   */
  @Get()
  async getActivities() {
    console.log('[GET /api/activities]');
    return await this.activitiesService.getActivities();
  }

  /**
   * 添加活动（管理员操作）
   * POST /api/activities
   * Body: { title, imageUrl, linkUrl, description?, sortOrder? }
   */
  @Post()
  async addActivity(
    @Body() body: { title: string; imageUrl: string; linkUrl: string; description?: string; sortOrder?: number }
  ) {
    console.log('[POST /api/activities] body:', body);
    return await this.activitiesService.addActivity(body);
  }

  /**
   * 删除活动（管理员操作）
   * DELETE /api/activities/:id
   */
  @Delete(':id')
  async deleteActivity(@Param('id') id: string) {
    console.log('[DELETE /api/activities/:id] id:', id);
    return await this.activitiesService.deleteActivity(parseInt(id));
  }
}
