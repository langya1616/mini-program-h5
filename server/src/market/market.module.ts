import { Module } from '@nestjs/common';
import { MarketController } from './market.controller';
import { MarketService } from './market.service';
import { MarketCrawlerService } from './market.crawler.service';
import { TasksService } from '../tasks/tasks.service';

@Module({
  controllers: [MarketController],
  providers: [MarketService, MarketCrawlerService, TasksService],
})
export class MarketModule {}
