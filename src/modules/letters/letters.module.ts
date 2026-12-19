import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { CmsLettersController } from './controllers/cms-letters.controller';
import { LettersController } from './controllers/letters.controller';
import { LetterAccessGuard } from './letter-access.guard';
import { LettersService } from './letters.service';
import { PortfolioLetter } from './portfolio-letter.entity';

@Module({
  imports: [SequelizeModule.forFeature([PortfolioLetter])],
  controllers: [LettersController, CmsLettersController],
  providers: [LettersService, LetterAccessGuard],
  exports: [LettersService],
})
export class LettersModule {}
