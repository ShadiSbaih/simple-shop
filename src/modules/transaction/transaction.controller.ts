import { Controller, Get, Param, Query, Req } from '@nestjs/common';
import { TransactionService } from './transaction.service';
import { Roles } from 'src/decorators/roles.decorator';
import type { PaginatedResult, PaginationQueryType } from 'src/types/util.types';
import { ZodValidationPipe } from 'src/pipes/zod-validation.pipe';
import { paginationSchema } from 'src/utils/api.util';
import type { UserTransaction } from 'generated/prisma';

@Controller('transaction')
@Roles(['CUSTOMER'])
export class TransactionController {
  constructor(private readonly transactionService: TransactionService) {}

  @Get()
  findAll(
    @Req() request: Express.Request,
    @Query(new ZodValidationPipe(paginationSchema))
    query: PaginationQueryType,
  ): Promise<PaginatedResult<UserTransaction>> {
    return this.transactionService.findAll(BigInt(request.user!.id), query);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Req() request: Express.Request) {
    return this.transactionService.findOne(
      BigInt(id),
      BigInt(request.user!.id),
    );
  }
}
