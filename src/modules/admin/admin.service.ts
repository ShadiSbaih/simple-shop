import { BadRequestException, Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import type {
  UpdateOrderStatusDTO,
  UpdateReturnStatusDTO,
} from './dto/admin.dto';
import { MoneyUtil } from 'src/utils/money.util';
import { Decimal } from 'generated/prisma/runtime/library';

@Injectable()
export class AdminService {
  constructor(private readonly prismaService: DatabaseService) {}

  async updateOrderStatus(orderId: bigint, updateData: UpdateOrderStatusDTO) {
    return this.prismaService.order.update({
      where: { id: orderId },
      data: { orderStatus: updateData.orderStatus },
      include: {
        orderProducts: { include: { product: true } },
        transactions: true,
        orderReturns: {
          include: { returnedItems: { include: { product: true } } },
        },
      },
    });
  }

  async updateReturnStatus(
    returnId: bigint,
    updateData: UpdateReturnStatusDTO,
  ) {
    return this.prismaService.$transaction(async (prismaTX) => {
      // Get the return order details
      const orderReturn = await prismaTX.orderReturn.findUniqueOrThrow({
        where: { id: returnId },
        include: {
          returnedItems: {
            include: {
              product: true,
            },
          },
          order: {
            include: {
              orderProducts: true,
              user: true,
            },
          },
        },
      });

      // Check if the status is changing to REFUND and no transaction exists yet
      if (
        updateData.returnStatus === 'REFUND' &&
        orderReturn.status !== 'REFUND'
      ) {
        // Calculate refund amount based on returned items
        const refundAmount = MoneyUtil.calculateTotalAmount(
          orderReturn.returnedItems.map((item) => ({
            price: item.product.price as Decimal,
            quantity: item.qty,
          })),
        );

        // Create a refund transaction
        await prismaTX.userTransaction.create({
          data: {
            amount: refundAmount,
            type: 'CREDIT',
            userId: orderReturn.order.userId,
            orderId: orderReturn.orderId,
            orderReturnId: returnId,
            paymentMethod: 'CASH',
          },
        });
      }

      // Update the return status
      const updatedReturn = await prismaTX.orderReturn.update({
        where: { id: returnId },
        data: { status: updateData.returnStatus },
        include: {
          returnedItems: { include: { product: true } },
          order: {
            include: {
              orderProducts: { include: { product: true } },
              user: true,
            },
          },
          transactions: true,
        },
      });

      return updatedReturn;
    });
  }

  async getAllOrders(query: any) {
    return this.prismaService.$transaction(async (prisma) => {
      const pagination = this.prismaService.handleQueryPagination(query);

      const orders = await prisma.order.findMany({
        ...pagination,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
            },
          },
          orderProducts: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  price: true,
                },
              },
            },
          },
          orderReturns: {
            select: {
              id: true,
              status: true,
              createdAt: true,
            },
          },
        },
      });

      const count = await prisma.order.count();

      return {
        data: orders,
        ...this.prismaService.formatPaginationResponse({
          page: pagination.page,
          count,
          limit: pagination.take,
        }),
      };
    });
  }

  async getAllReturns(query: any) {
    return this.prismaService.$transaction(async (prisma) => {
      const pagination = this.prismaService.handleQueryPagination(query);

      const returns = await prisma.orderReturn.findMany({
        ...pagination,
        orderBy: { createdAt: 'desc' },
        include: {
          order: {
            select: {
              id: true,
              userId: true,
              orderStatus: true,
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                },
              },
            },
          },
          returnedItems: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  price: true,
                },
              },
            },
          },
          transactions: true,
        },
      });

      const count = await prisma.orderReturn.count();

      return {
        data: returns,
        ...this.prismaService.formatPaginationResponse({
          page: pagination.page,
          count,
          limit: pagination.take,
        }),
      };
    });
  }
}
