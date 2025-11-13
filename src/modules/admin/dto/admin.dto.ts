import { z } from 'zod';
import { OrderStatus, ReturnStatus } from 'generated/prisma';

export const updateOrderStatusSchema = z.object({
  orderStatus: z.nativeEnum(OrderStatus),
});

export const updateReturnStatusSchema = z.object({
  returnStatus: z.nativeEnum(ReturnStatus),
});

export type UpdateOrderStatusDTO = z.infer<typeof updateOrderStatusSchema>;
export type UpdateReturnStatusDTO = z.infer<typeof updateReturnStatusSchema>;
