import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { TasksService } from './tasks.service';
import { MarketCrawlerService } from '../market/market.crawler.service';

@Module({
  imports: [ScheduleModule.forRoot()],
  providers: [TasksService, MarketCrawlerService],
})
export class TasksModule {}
