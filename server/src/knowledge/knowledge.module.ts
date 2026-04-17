import { Module } from '@nestjs/common';
import { KnowledgeController } from './knowledge.controller';
import { KnowledgeService } from './knowledge.service';
import { ExpertArticlesController } from './expert-articles.controller';
import { ExpertArticlesService } from './expert-articles.service';
import { ActivitiesController } from './activities.controller';
import { ActivitiesService } from './activities.service';
import { ExpertCoursesController } from './expert-courses.controller';
import { ExpertCoursesService } from './expert-courses.service';

@Module({
  controllers: [KnowledgeController, ExpertArticlesController, ActivitiesController, ExpertCoursesController],
  providers: [KnowledgeService, ExpertArticlesService, ActivitiesService, ExpertCoursesService],
  exports: [KnowledgeService, ExpertArticlesService, ActivitiesService, ExpertCoursesService],
})
export class KnowledgeModule {}
