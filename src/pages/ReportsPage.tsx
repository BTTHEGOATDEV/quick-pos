import React, { useMemo, useState } from 'react';
import type { Category, Expense, Product, SaleTransaction, StoreSettings } from '../types';
import { HISTORICAL_MONTHLY_BASELINE } from '../data/seedData';
import { formatCompactCurrency, formatCurrency, isToday } from '../utils/format';

interface ReportsPageProps {
  sales: SaleTransaction[];
  products: Product[];
  categories: Category[];
  expenses: Expense[];
  settings: StoreSettings;
}

export const ReportsPage: React.FC<ReportsPageProps> = ({
  sales,
  products,
  categories,
  expenses,
  settings,
}) => {
  const [trendMode, setTrendMode] = useState<'daily' | 'monthly'>('daily');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const sym = settings.currencySymbol;

  const metrics = useMemo(() => {
    const completed = sales.filter((s) => s.status === 'Completed');
    const todayRevenue = completed
      .filter((s) => isToday(s.date))
      .reduce((sum, s) => sum + s.total, 0);
    const totalSales = completed.reduce((sum, s) => sum + s.total, 0);
    const transactionsCount = completed.length;
    const avgTransaction = transactionsCount > 0 ? Math.round(totalSales / transactionsCount) : 0;

    const totalCOGS = completed.reduce(
      (sum, s) => sum + s.items.reduce((iSum, item) => iSum + item.costPrice * item.quantity, 0),
      0
    );
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
    const grossMargin = totalSales - totalCOGS;
    const estimatedProfit = grossMargin - totalExpenses;

    return {
      todayRevenue,
      totalSales,
      transactionsCount,
      avgTransaction,
      estimatedProfit,
      totalExpenses,
    };
  }, [sales, expenses]);

  // Last 7 days trend
  const dailyTrend = useMemo(() => {
    const completed = sales.filter((s) => s.status === 'Completed');
    const days: { label: string; revenue: number; count: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const dt = new Date();
      dt.setDate(dt.getDate() - i);
      const dayKey = dt.toISOString().slice(0, 10);
      const label =
        i === 0
          ? 'Today'
          : dt.toLocaleDateString('en-NG', { weekday: 'short', day: 'numeric' });
      const daySales = completed.filter((s) => s.date.slice(0, 10) === dayKey);
      days.push({
        label,
        revenue: daySales.reduce((sum, s) => sum + s.total, 0),
        count: daySales.length,
      });
    }
    return days;
  }, [sales]);

  // 6-month trend combining baseline + current month live figures
  const monthlyTrend = useMemo(() => {
    const currentMonthName = new Date().toLocaleDateString('en-NG', { month: 'short' });
    const completedRevenue = sales
      .filter((s) => s.status === 'Completed')
      .reduce((sum, s) => sum + s.total, 0);
    const currentExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

    return [
      ...HISTORICAL_MONTHLY_BASELINE.map((m) => ({
        label: m.label,
        revenue: m.revenue,
        count: Math.round(m.revenue / 36000),
        expenses: m.expenses,
      })),
      {
        label: currentMonthName,
        revenue: completedRevenue + 1420000, // Month-to-date + live session
        count: sales.filter((s) => s.status === 'Completed').length + 38,
        expenses: currentExpenses,
      },
    ];
  }, [sales, expenses]);

  const activeSeries = trendMode === 'daily' ? dailyTrend : monthlyTrend;
  const maxTrendValue = Math.max(1, ...activeSeries.map((d) => d.revenue));

  // Best-selling products
  const bestSellers = useMemo(() => {
    const map = new Map<
      string,
      { productId: string; name: string; sku: string; units: number; revenue: number }
    >();
    sales
      .filter((s) => s.status === 'Completed')
      .forEach((s) => {
        s.items.forEach((item) => {
          const prev = map.get(item.productId) ?? {
            productId: item.productId,
            name: item.name,
            sku: item.sku,
            units: 0,
            revenue: 0,
          };
          map.set(item.productId, {
            ...prev,
            units: prev.units + item.quantity,
            revenue: prev.revenue + item.lineTotal,
          });
        });
      });

    return Array.from(map.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 6);
  }, [sales]);

  // Sales by Category
  const categorySales = useMemo(() => {
    const productCatMap = new Map<string, string>();
    products.forEach((p) => productCatMap.set(p.id, p.category));

    const totals = new Map<string, number>();
    categories.forEach((c) => totals.set(c.name, 0));

    sales
      .filter((s) => s.status === 'Completed')
      .forEach((s) => {
        s.items.forEach((item) => {
          const cat = productCatMap.get(item.productId) ?? 'Groceries';
          totals.set(cat, (totals.get(cat) ?? 0) + item.lineTotal);
        });
      });

    const rows = Array.from(totals.entries())
      .map(([name, revenue]) => ({
        name,
        revenue,
        color: categories.find((c) => c.name === name)?.accentColor ?? '#C44D18',
      }))
      .sort((a, b) => b.revenue - a.revenue);

    const grand = Math.max(1, rows.reduce((s, r) => s + r.revenue, 0));
    return rows.map((r) => ({ ...r, share: Math.round((r.revenue / grand) * 100) }));
  }, [sales, products, categories]);

  // Payment method split
  const paymentSplit = useMemo(() => {
    const completed = sales.filter((s) => s.status === 'Completed');
    const grand = Math.max(1, completed.reduce((s, x) => s + x.total, 0));
    return (['Card', 'Bank Transfer', 'Cash'] as const).map((method) => {
      const subset = completed.filter((s) => s.paymentMethod === method);
      const amount = subset.reduce((s, x) => s + x.total, 0);
      return {
        method,
        count: subset.length,
        amount,
        share: Math.round((amount / grand) * 100),
      };
    });
  }, [sales]);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1320px] mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#241710]">
          Business Reports & Analytics
        </h1>
        <p className="text-sm text-[#6B574B] mt-1">
          Live revenue, category performance, margins, and operating expense tracking in {settings.currencyCode} ({sym}).
        </p>
      </div>

      {/* 6 Primary KPI Figures */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {[
          { label: "Today's Revenue", value: formatCurrency(metrics.todayRevenue, sym), accent: true },
          { label: 'Total Sales', value: formatCurrency(metrics.totalSales, sym) },
          { label: 'Transactions', value: String(metrics.transactionsCount) },
          { label: 'Avg Ticket Value', value: formatCurrency(metrics.avgTransaction, sym) },
          {
            label: 'Estimated Profit',
            value: formatCurrency(metrics.estimatedProfit, sym),
            positive: metrics.estimatedProfit >= 0,
          },
          { label: 'Expenses', value: formatCurrency(metrics.totalExpenses, sym), negative: true },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl bg-[#FFFDF9] border border-[#E5DBCE] p-4 flex flex-col justify-between"
          >
            <p className="text-xs font-medium text-[#6B574B]">{kpi.label}</p>
            <p
              className={`font-display text-xl font-bold tabular-nums mt-2 ${
                kpi.accent
                  ? 'text-[#C44D18]'
                  : kpi.negative
                  ? 'text-[#B93829]'
                  : kpi.positive
                  ? 'text-[#1E7A4C]'
                  : 'text-[#241710]'
              }`}
            >
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daily & Monthly Sales Trend Chart */}
        <div className="lg:col-span-2 rounded-2xl bg-[#FFFDF9] border border-[#E5DBCE] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-[#241710]">
                {trendMode === 'daily' ? 'Daily Sales Trend (Last 7 Days)' : 'Monthly Revenue Trend (6 Months)'}
              </h2>
              <p className="text-xs text-[#6B574B] mt-0.5">
                Hover bars to inspect exact revenue and order counts
              </p>
            </div>
            <div className="flex items-center gap-1 bg-[#F4EDE2] p-1 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setTrendMode('daily');
                  setHoveredIndex(null);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  trendMode === 'daily'
                    ? 'bg-[#FFFDF9] text-[#241710] shadow-sm'
                    : 'text-[#6B574B] hover:text-[#241710]'
                }`}
              >
                Daily
              </button>
              <button
                type="button"
                onClick={() => {
                  setTrendMode('monthly');
                  setHoveredIndex(null);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  trendMode === 'monthly'
                    ? 'bg-[#FFFDF9] text-[#241710] shadow-sm'
                    : 'text-[#6B574B] hover:text-[#241710]'
                }`}
              >
                Monthly
              </button>
            </div>
          </div>

          {/* Interactive SVG Bar Chart */}
          <div className="relative pt-6">
            {hoveredIndex !== null && activeSeries[hoveredIndex] && (
              <div className="absolute top-0 right-0 rounded-xl bg-[#241710] text-[#FBF7F0] px-3 py-1.5 text-xs font-mono tabular-nums shadow-md">
                {activeSeries[hoveredIndex].label}:{' '}
                <span className="font-bold text-[#F69D6E]">
                  {formatCurrency(activeSeries[hoveredIndex].revenue, sym)}
                </span>{' '}
                · {activeSeries[hoveredIndex].count} orders
              </div>
            )}

            <div className="h-[240px] flex items-end gap-3 sm:gap-5 pt-4 pb-2 border-b border-[#E8DFD3]">
              {activeSeries.map((point, idx) => {
                const heightPct = Math.max(6, Math.round((point.revenue / maxTrendValue) * 100));
                const isLast = idx === activeSeries.length - 1;
                const isHovered = hoveredIndex === idx;

                return (
                  <div
                    key={point.label}
                    onMouseEnter={() => setHoveredIndex(idx)}
                    onMouseLeave={() => setHoveredIndex(null)}
                    className="flex-1 flex flex-col items-center justify-end h-full group cursor-pointer"
                  >
                    <span className="text-[10px] font-mono text-[#6B574B] tabular-nums mb-1.5 hidden sm:block">
                      {formatCompactCurrency(point.revenue, sym)}
                    </span>
                    <div className="w-full max-w-[54px] flex-1 flex items-end">
                      <div
                        style={{ height: `${heightPct}%` }}
                        className={`w-full rounded-t-xl transition-all duration-200 ${
                          isHovered || isLast
                            ? 'bg-[#C44D18]'
                            : 'bg-[#DFCBBB] group-hover:bg-[#C44D18]/80'
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-3 sm:gap-5 pt-2.5">
              {activeSeries.map((point) => (
                <div
                  key={point.label}
                  className="flex-1 text-center text-xs font-medium text-[#5C493E] truncate"
                >
                  {point.label}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sales by Category Breakdown */}
        <div className="rounded-2xl bg-[#FFFDF9] border border-[#E5DBCE] p-6 space-y-5">
          <div>
            <h2 className="font-display text-lg font-bold text-[#241710]">Sales by Category</h2>
            <p className="text-xs text-[#6B574B] mt-0.5">
              Revenue share across product aisles
            </p>
          </div>

          <div className="space-y-3.5">
            {categorySales.map((cat) => (
              <div key={cat.name} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#241710]">{cat.name}</span>
                  <span className="font-mono text-[#5C493E] tabular-nums">
                    {formatCurrency(cat.revenue, sym)} · {cat.share}%
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#F1E8DC] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.max(4, cat.share)}%`,
                      backgroundColor: cat.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row: Best Sellers & Payment Methods */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Best-Selling Products */}
        <div className="lg:col-span-2 rounded-2xl bg-[#FFFDF9] border border-[#E5DBCE] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#241710]">
              Best-Selling Products
            </h2>
            <span className="text-xs text-[#7D6A5C]">Ranked by revenue</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EAE0D3] text-xs font-semibold text-[#5C493E]">
                  <th className="py-2.5 pr-4">Product</th>
                  <th className="py-2.5 px-4 text-right">Units Sold</th>
                  <th className="py-2.5 pl-4 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0E7DA] text-sm">
                {bestSellers.map((item, idx) => (
                  <tr key={item.productId}>
                    <td className="py-3 pr-4">
                      <span className="font-mono text-xs text-[#7D6A5C] mr-2">
                        0{idx + 1}.
                      </span>
                      <span className="font-semibold text-[#241710]">{item.name}</span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs text-[#5C493E] tabular-nums">
                      {item.units}
                    </td>
                    <td className="py-3 pl-4 text-right font-mono font-semibold text-[#241710] tabular-nums">
                      {formatCurrency(item.revenue, sym)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Payment Method Breakdown */}
        <div className="rounded-2xl bg-[#FFFDF9] border border-[#E5DBCE] p-6 space-y-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#241710]">Payment Channels</h2>
            <p className="text-xs text-[#6B574B] mt-0.5">
              Tender mix across completed sales
            </p>
          </div>

          <div className="space-y-3 pt-1">
            {paymentSplit.map((pm) => (
              <div
                key={pm.method}
                className="rounded-xl bg-[#FBF7F0] border border-[#E8DFD3] p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-semibold text-[#241710]">{pm.method}</p>
                  <p className="text-xs text-[#6B574B] tabular-nums">
                    {pm.count} transactions · {pm.share}% of total
                  </p>
                </div>
                <p className="font-mono text-sm font-bold text-[#C44D18] tabular-nums">
                  {formatCurrency(pm.amount, sym)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
