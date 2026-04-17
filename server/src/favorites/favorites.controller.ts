import { Controller, Get, Post, Delete, Body, Param, Headers, Query } from '@nestjs/common';
import { FavoritesService, FavoriteType } from './favorites.service';

@Controller('favorites')
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  /**
   * 添加收藏
   */
  @Post()
  async addFavorite(
    @Body() body: { itemType: FavoriteType; itemId: string; itemData: any },
    @Headers('authorization') token: string
  ) {
    return this.favoritesService.addFavorite(token, body.itemType, body.itemId, body.itemData);
  }

  /**
   * 删除收藏
   */
  @Delete(':id')
  async removeFavorite(
    @Param('id') id: string,
    @Headers('authorization') token: string
  ) {
    return this.favoritesService.removeFavorite(token, parseInt(id));
  }

  /**
   * 获取收藏列表
   */
  @Get()
  async getFavorites(
    @Query('type') type: string,
    @Headers('authorization') token: string
  ) {
    return this.favoritesService.getFavorites(token, type);
  }

  /**
   * 检查是否已收藏
   */
  @Get('check')
  async checkFavorite(
    @Query('itemType') itemType: string,
    @Query('itemId') itemId: string,
    @Headers('authorization') token: string
  ) {
    return this.favoritesService.checkFavorite(token, itemType, itemId);
  }

  /**
   * 切换收藏状态（收藏/取消收藏）
   */
  @Post('toggle')
  async toggleFavorite(
    @Body() body: { itemType: FavoriteType; itemId: string; itemData: any },
    @Headers('authorization') token: string
  ) {
    return this.favoritesService.toggleFavorite(token, body.itemType, body.itemId, body.itemData);
  }
}
