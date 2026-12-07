import "server-only";
import { connectToDatabase } from "@/lib/mongodb";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { User } from "@/models/User";
import { RevenueEntry } from "@/models/RevenueEntry";
import { getRevenueDateRanges } from "@/lib/date-ranges";
import { serializeOrder } from "@/lib/services/order.service";
import { serializeProduct } from "@/lib/services/product.service";

export interface DailyRevenuePoint {
  date: string;
  label: string;
  revenue: number;
}

export interface AdminDashboardStats {
  orders: {
    total: number;
    pending: number;
    inProgress: number;
    delivered: number;
    cancelledOrRejected: number;
    returnRequested: number;
    returned: number;
  };
  revenue: {
    today: number;
    yesterday: number;
    thisWeek: number;
    lastWeek: number;
    thisMonth: number;
    total: number;
  };
  dailyRevenue: DailyRevenuePoint[];
  catalog: {
    totalProducts: number;
    totalCustomers: number;
  };
  recentOrders: ReturnType<typeof serializeOrder>[];
  lowStockProducts: ReturnType<typeof serializeProduct>[];
}

async function sumRevenueBetween(start: Date, end: Date): Promise<number> {
  const [res] = await RevenueEntry.aggregate<{ total: number }>([
    { $match: { createdAt: { $gte: start, $lt: end } } },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);
  return Number((res?.total ?? 0).toFixed(2));
}

async function sumRevenueSince(start: Date): Promise<number> {
  const [res] = await RevenueEntry.aggregate<{ total: number }>([
    { $match: { createdAt: { $gte: start } } },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);
  return Number((res?.total ?? 0).toFixed(2));
}

export async function getAdminDashboardStats(): Promise<AdminDashboardStats> {
  await connectToDatabase();

  const ranges = getRevenueDateRanges();

  // 7-day rolling window start
  const sevenDaysAgo = new Date(ranges.today.start);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

  const [
    statusCounts,
    todayRev,
    yesterdayRev,
    thisWeekRev,
    lastWeekRev,
    thisMonthRev,
    totalRevAgg,
    dailyAgg,
    totalProducts,
    totalCustomers,
    recentOrderDocs,
    lowStockDocs,
  ] = await Promise.all([
    Order.aggregate<{ _id: string; count: number }>([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    sumRevenueSince(ranges.today.start),
    sumRevenueBetween(ranges.yesterday.start, ranges.yesterday.end),
    sumRevenueSince(ranges.thisWeek.start),
    sumRevenueBetween(ranges.lastWeek.start, ranges.lastWeek.end),
    sumRevenueSince(ranges.thisMonth.start),
    RevenueEntry.aggregate<{ total: number }>([
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
    RevenueEntry.aggregate<{ _id: string; total: number }>([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
          },
          total: { $sum: "$amount" },
        },
      },
    ]),
    Product.countDocuments({ isActive: true }),
    User.countDocuments({ role: "USER" }),
    Order.find({})
      .sort({ createdAt: -1 })
      .limit(8)
      .populate("user", "name email")
      .lean(),
    Product.find({ isActive: true, stock: { $lte: 5 } })
      .sort({ stock: 1 })
      .limit(8)
      .lean(),
  ]);

  const countByStatus = new Map<string, number>();
  let totalOrders = 0;
  for (const row of statusCounts) {
    countByStatus.set(row._id, row.count);
    totalOrders += row.count;
  }

  const dailyLookup = new Map<string, number>();
  for (const row of dailyAgg) {
    dailyLookup.set(row._id, Number(row.total.toFixed(2)));
  }

  const dailyRevenue: DailyRevenuePoint[] = [];
  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(ranges.today.start);
    d.setDate(d.getDate() - offset);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
      2,
      "0"
    )}-${String(d.getDate()).padStart(2, "0")}`;
    const label = d.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
    dailyRevenue.push({
      date: key,
      label,
      revenue: dailyLookup.get(key) ?? 0,
    });
  }

  return {
    orders: {
      total: totalOrders,
      pending: countByStatus.get("PENDING") ?? 0,
      inProgress:
        (countByStatus.get("CONFIRMED") ?? 0) +
        (countByStatus.get("SHIPPED") ?? 0),
      delivered: countByStatus.get("DELIVERED") ?? 0,
      cancelledOrRejected:
        (countByStatus.get("CANCELLED") ?? 0) +
        (countByStatus.get("REJECTED") ?? 0),
      returnRequested: countByStatus.get("RETURN_REQUESTED") ?? 0,
      returned: countByStatus.get("RETURNED") ?? 0,
    },
    revenue: {
      today: todayRev,
      yesterday: yesterdayRev,
      thisWeek: thisWeekRev,
      lastWeek: lastWeekRev,
      thisMonth: thisMonthRev,
      total: Number((totalRevAgg[0]?.total ?? 0).toFixed(2)),
    },
    dailyRevenue,
    catalog: {
      totalProducts,
      totalCustomers,
    },
    recentOrders: recentOrderDocs.map((doc) =>
      serializeOrder(doc as unknown as Parameters<typeof serializeOrder>[0])
    ),
    lowStockProducts: lowStockDocs.map((doc) =>
      serializeProduct(doc as unknown as Parameters<typeof serializeProduct>[0])
    ),
  };
}

export async function listUsersWithOrderCounts() {
  await connectToDatabase();

  const [users, orderAgg] = await Promise.all([
    User.find({})
      .sort({ createdAt: -1 })
      .select("_id name email role createdAt")
      .lean(),
    Order.aggregate<{ _id: string; count: number; spent: number }>([
      {
        $group: {
          _id: { $toString: "$user" },
          count: { $sum: 1 },
          spent: { $sum: "$total" },
        },
      },
    ]),
  ]);

  const statsMap = new Map<string, { count: number; spent: number }>();
  for (const row of orderAgg) {
    statsMap.set(row._id, { count: row.count, spent: row.spent });
  }

  return users.map((u) => {
    const id = u._id.toString();
    const s = statsMap.get(id) ?? { count: 0, spent: 0 };
    return {
      id,
      name: u.name,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt.toISOString(),
      orderCount: s.count,
      totalSpent: Number(s.spent.toFixed(2)),
    };
  });
}
