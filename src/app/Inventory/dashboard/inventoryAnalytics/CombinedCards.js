'use client';

import { useEffect, useState, useMemo } from "react";
import { createBrowserSupabaseClient } from "@/utils/supabaseClient";

export default function CombinedDashboardCards() {
  const supabase = createBrowserSupabaseClient();

  const [stats, setStats] = useState({
    // Issuance metrics
    totalOutOnLoan: 0,
    overdueCount: 0,
    loanGrowth: 0,
    overdueGrowth: 0,

    // Operational/Maintenance metrics
    totalMaintenance: 0,
    maintenanceGrowth: 0,
    totalDisposed: 0,
    disposedGrowth: 0,

    // Inventory metrics
    totalItems: 0,
    itemGrowth: 0,
    totalValue: 0,
    valueGrowth: 0
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const fetchAllDashboardStats = async () => {
      try {
        const [
          { data: issuanceData, error: issuanceError },
          { data: suppliersData, error: suppliersError },
          { data: maintenanceData, error: maintenanceError },
          { data: disposalData, error: disposalError },
          { data: inventoryData, error: inventoryError }
        ] = await Promise.all([
          supabase.from('issuance').select('id, due_date, return_date, condition_on_return, created_at'),
          supabase.from('suppliers').select('id, created_at'),
          supabase.from('maintenance').select('id, scheduled_date, status'),
          supabase.from('disposal_log').select('id, authorized_date'),
          supabase.from('inventory').select('quantity, price, category, created_at')
        ]);

        if (issuanceError) throw issuanceError;
        if (suppliersError) throw suppliersError;
        if (maintenanceError) throw maintenanceError;
        if (disposalError) throw disposalError;
        if (inventoryError) throw inventoryError;

        if (isMounted) {
          const now = new Date();
          const currentMonth = now.getMonth();
          const currentYear = now.getFullYear();
          
          const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
          const prevMonth = lastMonthDate.getMonth();
          const prevMonthYear = lastMonthDate.getFullYear();

          const calcGrowth = (current, prev) => {
            if (prev === 0) return 0; 
            return Number((((current - prev) / prev) * 100).toFixed(1));
          };

          // 1. Issuance Calculations
          let activeLoans = 0, overdueLoans = 0;
          let prevActiveLoans = 0, prevOverdueLoans = 0;

          if (issuanceData) {
            issuanceData.forEach(record => {
              const itemDate = new Date(record.created_at);
              const isPrevMonth = itemDate.getMonth() === prevMonth && itemDate.getFullYear() === prevMonthYear;
              const isReturned = !!record.return_date || record.condition_on_return !== null;
              const isOverdue = record.due_date && new Date(record.due_date) < now;

              if (!isReturned) {
                if (isOverdue) overdueLoans++;
                else activeLoans++;
              }

              if (isPrevMonth && !isReturned) {
                if (isOverdue) prevOverdueLoans++;
                else prevActiveLoans++;
              }
            });
          }

          // 2. Maintenance Calculations (Strictly Pending Inspection)
          let activeMaintenanceTotal = 0;
          let currentMaintenance = 0, prevMaintenance = 0;

          if (maintenanceData) {
            maintenanceData.forEach(m => {
              if (m.status === 'Pending Inspection') {
                activeMaintenanceTotal++;
                const date = new Date(m.scheduled_date);
                if (date.getMonth() === currentMonth && date.getFullYear() === currentYear) {
                  currentMaintenance++;
                } else if (date.getMonth() === prevMonth && date.getFullYear() === prevMonthYear) {
                  prevMaintenance++;
                }
              }
            });
          }

          // 3. Disposed Calculations
          let currentDisposed = 0, prevDisposed = 0;
          if (disposalData) {
            disposalData.forEach(d => {
              const date = new Date(d.authorized_date);
              if (date.getMonth() === currentMonth && date.getFullYear() === currentYear) currentDisposed++;
              else if (date.getMonth() === prevMonth && date.getFullYear() === prevMonthYear) prevDisposed++;
            });
          }

          // 4. Inventory Calculations
          let currentMonthValue = 0, prevMonthValue = 0;
          let currentMonthItems = 0, prevMonthItems = 0;
          let totalItemsSum = 0, totalValueSum = 0;

          if (inventoryData) {
            inventoryData.forEach(item => {
              const qty = Number(item.quantity) || 0;
              const price = Number(item.price) || 0;
              const itemTotal = qty * price;
              const itemDate = new Date(item.created_at);

              totalItemsSum += qty;
              totalValueSum += itemTotal;

              const isCurrentMonth = itemDate.getMonth() === currentMonth && itemDate.getFullYear() === currentYear;
              const isPrevMonth = itemDate.getMonth() === prevMonth && itemDate.getFullYear() === prevMonthYear;

              if (isCurrentMonth) {
                currentMonthValue += itemTotal;
                currentMonthItems += qty;
              } else if (isPrevMonth) {
                prevMonthValue += itemTotal;
                prevMonthItems += qty;
              }
            });
          }

          setStats({
            totalOutOnLoan: activeLoans,
            overdueCount: overdueLoans,
            loanGrowth: calcGrowth(activeLoans, prevActiveLoans),
            overdueGrowth: calcGrowth(overdueLoans, prevOverdueLoans),

            totalMaintenance: activeMaintenanceTotal,
            maintenanceGrowth: calcGrowth(currentMaintenance, prevMaintenance),

            totalDisposed: disposalData?.length || 0,
            disposedGrowth: calcGrowth(currentDisposed, prevDisposed),

            totalItems: totalItemsSum,
            itemGrowth: calcGrowth(currentMonthItems, prevMonthItems),

            totalValue: totalValueSum,
            valueGrowth: calcGrowth(currentMonthValue, prevMonthValue)
          });
        }
      } catch (err) {
        console.error("Failed to fetch dashboard stats:", err?.message);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchAllDashboardStats();

    return () => {
      isMounted = false;
    };
  }, [supabase]);

  const formatCurrencyValue = useMemo(() => {
    return (value) => {
      if (value >= 1_000_000_000) return `₱${(value / 1_000_000_000).toFixed(1)}B`;
      if (value >= 1_000_000) return `₱${(value / 1_000_000).toFixed(1)}M`;
      if (value >= 1000) return `₱${(value / 1000).toFixed(1)}K`;
      return `₱${value.toFixed(2)}`;
    };
  }, []);

  const cardConfig = useMemo(() => [
    {
      label: "Total Units",
      value: loading ? "..." : stats.totalItems.toLocaleString(),
      icon: 'bi bi-box-seam',
      growth: stats.itemGrowth
    },
    {
      label: "Total Value",
      value: loading ? "..." : formatCurrencyValue(stats.totalValue),
      icon: 'bi bi-wallet',
      growth: stats.valueGrowth
    },
    {
      label: "Active Issuances",
      value: loading ? "..." : stats.totalOutOnLoan.toLocaleString(),
      icon: "bi bi-box-arrow-up",
      growth: stats.loanGrowth
    },
    {
      label: "Overdue Items",
      value: loading ? "..." : stats.overdueCount.toLocaleString(),
      icon: "bi bi-exclamation-octagon",
      growth: stats.overdueGrowth
    },
    {
      label: "Under Maintenance",
      value: loading ? "..." : stats.totalMaintenance.toLocaleString(),
      icon: 'bi bi-wrench-adjustable',
      growth: stats.maintenanceGrowth
    },
    {
      label: "Disposed Items",
      value: loading ? "..." : stats.totalDisposed.toLocaleString(),
      icon: 'bi bi-trash3',
      growth: stats.disposedGrowth
    },
  ], [loading, stats, formatCurrencyValue]);

  if (loading) {
    return (
      <div className="row g-3 mb-3">
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <div className="col-md-4 col-sm-6 col-12" key={item}>
            <div className="card p-3 border shadow-sm rounded bg-white placeholder-glow">
              <div className="card-body p-2">
                <span className="placeholder col-6 bg-secondary"></span>
                <h4 className="card-text mt-3 placeholder col-4 bg-secondary"></h4>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="row g-3 mb-3">
      {cardConfig.map((card, index) => {
        const growthValue = Number(card.growth || 0);

        return (
          <div className="col-md-4 col-sm-6 col-6" key={index}>
            <div className="card p-3 border shadow-sm rounded bg-white">
              <div className="card-body p-2">
                <div>
                  <p className="card-title m-0 text-muted small fw-bold text-uppercase">
                    <i className={`${card.icon} me-2 text-dark`}></i>{card.label}
                  </p>
                  <div className="d-flex align-items-baseline mt-2">
                    <h4 className="card-text m-0 fw-bold">{card.value}</h4>
                  </div>
                </div>
                
                <div className="text-muted mt-1" style={{ fontSize: '0.7rem' }}>
                  <span className={`small fw-bold ${
                    growthValue > 0 ? 'text-success' : growthValue < 0 ? 'text-danger' : 'text-muted'
                  }`}>
                    {growthValue !== 0 && (
                      <i className={`me-1 bi bi-caret-${growthValue > 0 ? 'up-fill' : 'down-fill'}`}></i>
                    )}
                    {growthValue === 0 ? '0% (No change)' : `${Math.abs(growthValue)}%`}
                  </span>
                  <span className="ms-1"> vs. last month</span>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}