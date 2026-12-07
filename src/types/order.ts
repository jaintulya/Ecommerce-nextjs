export type UserRole = "USER" | "ADMIN";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "REJECTED"
  | "RETURN_REQUESTED"
  | "RETURNED"
  | "RETURN_REJECTED";

export type ActorRole = "USER" | "ADMIN";

export interface OrderItemSnapshot {
  productId: string;
  productSlug: string;
  name: string;
  image: string;
  price: number;
  variant: string;
  quantity: number;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
}

export interface StatusHistoryEntry {
  status: OrderStatus;
  changedBy: string;
  changedByName?: string;
  role: ActorRole;
  note?: string;
  changedAt: string;
}

export interface OrderDTO {
  id: string;
  orderNumber: string;
  userId: string;
  customerName?: string;
  customerEmail?: string;
  items: OrderItemSnapshot[];
  shippingAddress: ShippingAddress;
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentMethod: "COD";
  status: OrderStatus;
  statusHistory: StatusHistoryEntry[];
  deliveredAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CartItemDTO {
  productId: string;
  name: string;
  price: number;
  image: string;
  variant: string;
  quantity: number;
  stock: number;
}

export interface ReviewDTO {
  id: string;
  productId: string;
  productSlug?: string;
  productName?: string;
  userId: string;
  userName: string;
  userImage?: string;
  rating: number;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
  updatedAt: string;
}
