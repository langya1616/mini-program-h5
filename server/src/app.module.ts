import { Module } from '@nestjs/common';
import { AppController } from '@/app.controller';
import { AppService } from '@/app.service';
import { HerbsModule } from '@/herbs/herbs.module';
import { XianxianModule } from '@/xianxian/xianxian.module';
import { GapModule } from '@/gap/gap.module';
import { CollectionModule } from '@/collection/collection.module';
import { YaoxieModule } from '@/yaoxie/yaoxie.module';
import { UserModule } from '@/user/user.module';
import { TradingModule } from '@/trading/trading.module';
import { KnowledgeModule } from '@/knowledge/knowledge.module';
import { FilesModule } from '@/files/files.module';
import { FavoritesModule } from '@/favorites/favorites.module';
import { SuggestionsModule } from '@/suggestions/suggestions.module';
import { MarketModule } from '@/market/market.module';
import { UploadModule } from '@/upload/upload.module';
import { TasksModule } from '@/tasks/tasks.module';
import { IndustryModule } from '@/industry/industry.module';
import { QuotesModule } from '@/quotes/quotes.module';
import { InquiryModule } from '@/inquiry/inquiry.module';
import { DownloadModule } from '@/download/download.module';

@Module({
  imports: [HerbsModule, XianxianModule, GapModule, CollectionModule, YaoxieModule, UserModule, TradingModule, KnowledgeModule, FilesModule, FavoritesModule, SuggestionsModule, MarketModule, UploadModule, TasksModule, IndustryModule, QuotesModule, InquiryModule, DownloadModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
