import {
  Controller,
  Get,
  Patch,
  Param,
  Body,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { Roles } from 'src/decorators/roles.decorator';
import { ZodValidationPipe } from 'src/pipes/zod-validation.pipe';
import {
  updateOrderStatusSchema,
  updateReturnStatusSchema,
  type UpdateOrderStatusDTO,
  type UpdateReturnStatusDTO,
} from './dto/admin.dto';
import { paginationSchema } from 'src/utils/api.util';
import type { PaginationQueryType } from 'src/types/util.types';

@Controller('admin')
@Roles(['ADMIN'])
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('orders')
  getAllOrders(
    @Query(new ZodValidationPipe(paginationSchema))
    query: PaginationQueryType,
  ) {
    return this.adminService.getAllOrders(query);
  }

  @Patch('orders/:id/status')
  updateOrderStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(updateOrderStatusSchema))
    updateData: UpdateOrderStatusDTO,
  ) {
    return this.adminService.updateOrderStatus(BigInt(id), updateData);
  }

  @Get('returns')
  getAllReturns(
    @Query(new ZodValidationPipe(paginationSchema))
    query: PaginationQueryType,
  ) {
    return this.adminService.getAllReturns(query);
  }

  @Patch('returns/:id/status')
  updateReturnStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(updateReturnStatusSchema))
    updateData: UpdateReturnStatusDTO,
  ) {
    return this.adminService.updateReturnStatus(BigInt(id), updateData);
  }
}
