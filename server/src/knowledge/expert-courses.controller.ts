import { Controller, Get, Post, Put, Delete, Param, Query, Body } from '@nestjs/common';
import { ExpertCoursesService } from './expert-courses.service';

@Controller('expert-courses')
export class ExpertCoursesController {
  constructor(private readonly expertCoursesService: ExpertCoursesService) {}

  @Get()
  async findAll(
    @Query('category') category?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string
  ) {
    if (category) {
      return this.expertCoursesService.findByCategory(
        category,
        parseInt(limit || '20'),
        parseInt(offset || '0')
      );
    }
    return this.expertCoursesService.findAll(
      parseInt(limit || '20'),
      parseInt(offset || '0')
    );
  }

  @Get('stats')
  async getStats() {
    return this.expertCoursesService.getStats();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const item = await this.expertCoursesService.findOne(parseInt(id));
    if (item) {
      await this.expertCoursesService.incrementViews(parseInt(id));
    }
    return item;
  }

  @Post()
  async create(@Body() body: {
    category: string;
    title: string;
    cover?: string;
    author?: string;
    description?: string;
    content?: string;
    video_url?: string;
  }) {
    return this.expertCoursesService.create(body);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() body: Partial<{
      category: string;
      title: string;
      cover: string;
      author: string;
      description: string;
      content: string;
      video_url: string;
    }>
  ) {
    return this.expertCoursesService.update(parseInt(id), body);
  }

  @Delete(':id')
  async delete(@Param('id') id: string) {
    return this.expertCoursesService.delete(parseInt(id));
  }
}
