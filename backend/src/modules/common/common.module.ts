import { Module, Global } from '@nestjs/common';
import { DatabaseModule } from 'src/infra/database/database.module';
import { FileModule } from '../file/file.module';

@Global()
@Module({
  imports: [DatabaseModule,FileModule],
  providers: [],
  exports: [],
})
export class CommonModule {}

