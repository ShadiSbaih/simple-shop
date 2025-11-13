import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { PaginatedResult, PaginationQueryType } from 'src/types/util.types';
import { removeFields } from 'src/utils/object.util';
import { UserTransaction } from 'generated/prisma';

@Injectable()
export class TransactionService {
  constructor(private readonly prismaService: DatabaseService) {}

  async findAll(
    userId: bigint,
    query: PaginationQueryType,
  ): Promise<PaginatedResult<UserTransaction>> {
    return this.prismaService.$transaction(async (prisma) => {
      const pagination = this.prismaService.handleQueryPagination(query);

      const transactions = await prisma.userTransaction.findMany({
        ...removeFields(pagination, ['page']),
        where: { userId },
        orderBy: { createdAt: 'desc' },
        include: {
          order: {
            select: {
              id: true,
              orderStatus: true,
              createdAt: true,
            },
          },
          orderReturn: {
            select: {
              id: true,
              status: true,
              createdAt: true,
            },
          },
        },
      });

      const count = await prisma.userTransaction.count({
        where: { userId },
      });

      return {
        data: transactions,
        ...this.prismaService.formatPaginationResponse({
          page: pagination.page,
          count,
          limit: pagination.take,
        }),
      };
    });
  }

  async findOne(id: bigint, userId: bigint) {
    return this.prismaService.userTransaction.findUniqueOrThrow({
      where: { id, userId },
      include: {
        order: {
          select: {
            id: true,
            orderStatus: true,
            createdAt: true,
          },
        },
        orderReturn: {
          select: {
            id: true,
            status: true,
            createdAt: true,
          },
        },
      },
    });
  }
}
