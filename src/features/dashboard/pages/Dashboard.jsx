import { Home, RefreshCcw } from 'lucide-react'
import React, { useMemo, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import DatePicker from '../../../components/common/DatePicker'

import {
  DndContext,
  closestCenter,
} from "@dnd-kit/core";

import {
  SortableContext,
  rectSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";

import SortableCard from "../../dashboard/components/SortableCard";
import { DashboardCards } from "../data/dataCart";
import { useDashboardLayout } from '../../../context/DashboardLayoutContext';
import SaleCart from '../components/SaleCart';
import TopSellingCart from '../components/TopSellingCart';
import SalePayment from '../components/SalePayment';
import RecentOrder from '../components/RecentOrder';
import LowStock from '../components/LowStock';
import MounthlySummery from '../components/MounthlySummery';
import useCategoryState from '../../category/hook/useCategoryState';
import useGetAllSales from '../../sale/hook/useGetAllSales';
import useGetAllCustomer from '../../customer/hook/useGetAllCustomer';
import useGetAllProduct from '../../product/hook/useGetAllProduct';
import { formatDateParam } from "../utils/dateRange";
import { useTranslation } from "../../../utils/i18n";

function Dashboard() {
  const t = useTranslation();
  const queryClient = useQueryClient();
  const { drage } = useDashboardLayout();
  const [orderedCards, setOrderedCards] = useState(DashboardCards);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const dateFrom = formatDateParam(fromDate);
  const dateTo = formatDateParam(toDate);

  function handleDragEnd(event) {
    const { active, over } = event;
    if (!over) return;
    if (active.id !== over.id) {
      setOrderedCards((prev) => {
        const oldIndex = prev.findIndex((item) => item.id === active.id);
        const newIndex = prev.findIndex((item) => item.id === over.id);
        if (oldIndex === -1 || newIndex === -1) return prev;
        return arrayMove(prev, oldIndex, newIndex);
      });
    }
  }

  const { query } = useGetAllProduct();
  const allProduct = query?.data?.data?.total ?? 0;
  const { total } = useGetAllCustomer();
  const { data: response } = useGetAllSales({ dateFrom, dateTo });
  const sales = response?.data?.total;
  const { stats } = useCategoryState();

  async function handleRefresh() {
    if (isRefreshing) return;
    setIsRefreshing(true);
    try {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["sales"] }),
        queryClient.invalidateQueries({ queryKey: ["customers"] }),
        queryClient.invalidateQueries({ queryKey: ["customer-stats"] }),
        queryClient.invalidateQueries({ queryKey: ["products"] }),
        queryClient.invalidateQueries({ queryKey: ["categories"] }),
        queryClient.refetchQueries({ type: "active" }),
      ]);
    } finally {
      setIsRefreshing(false);
    }
  }

  const displayCards = useMemo(() => {
    return orderedCards.map((card) => {
      if (card.id === 'sales' || card.id === 'totalSales') {
        return {
          ...card,
          value: sales ?? 0,
          growth: response?.data?.growth ?? stats?.growth ?? null,
        };
      }
      if (card.id === "customers" || card.id === "totalCustomers") {
        return {
          ...card,
          value: total ?? 0,
          growth: stats?.growth ?? null,
        };
      }
      if (card.id === "products" || card.id === "totalProducts") {
        return {
          ...card,
          value: allProduct ?? 0,
          growth: stats?.growth ?? null,
        };
      }

      return {
        ...card,
        value: stats?.[card.id] ?? 0,
        growth: stats?.growth ?? null,
      };
    });
  }, [orderedCards, stats, sales, total, allProduct, response]);

  return (
    <div>
      {/* Header */}
      <div className='flex flex-wrap justify-between items-center gap-3 px-5'>
        <div className='flex gap-3 justify-center items-center'>
          <Home size={20} className="text-gray-900" />
          <h1 className='font-medium text-xl'>{t("Dashboard")}</h1>
        </div>
        <div className='flex flex-wrap items-center gap-3'>
          <DatePicker
            value={fromDate}
            onChange={(date) => setFromDate(date)}
            prefixLabel={t("From:")}
            placeholder={t("Start date")}
          />
          <DatePicker
            value={toDate}
            onChange={(date) => setToDate(date)}
            prefixLabel={t("To:")}
            placeholder={t("End date")}
          />
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className='flex items-center gap-2 border cursor-pointer border-gray-200 px-4 py-2 bg-blue-800 hover:bg-blue-900 disabled:opacity-70 text-white rounded-lg transition'
          >
            <RefreshCcw size={20} className={isRefreshing ? "animate-spin" : ""} />
            {isRefreshing ? t("Refreshing...") : t("Refresh")}
          </button>
        </div>
      </div>

      {/* Cart */}
      <div className='mt-5'>
        <DndContext
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={displayCards.map((card) => card.id)}
            strategy={rectSortingStrategy}
          >
            <div
              className="
                grid
                grid-cols-1
                md:grid-cols-2
                xl:grid-cols-4
                gap-5
              "
            >
              {displayCards.map((card) => (
                <SortableCard
                  key={card.id}
                  card={card}
                  disabled={!drage}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      </div>

      {/* Sale Cart */}
      <div className='mt-5 flex gap-5 w-[100%] h-[400px]'>
        <div className='w-[38%] min-w-0'>
          <SaleCart dateFrom={dateFrom} dateTo={dateTo} />
        </div>
        <div className='w-[30%] min-w-0'>
          <TopSellingCart dateFrom={dateFrom} dateTo={dateTo} />
        </div>
        <div className='w-[31%] min-w-0'>
          <SalePayment dateFrom={dateFrom} dateTo={dateTo} />
        </div>
      </div>

      <div className='flex gap-5 w-[100%] h-[400px]'>
        <div className='w-[38%] min-w-0'>
          <RecentOrder dateFrom={dateFrom} dateTo={dateTo} />
        </div>
        <div className='w-[30%] min-w-0'>
          <LowStock />
        </div>
        <div className='w-[31%] min-w-0'>
          <MounthlySummery dateFrom={dateFrom} dateTo={dateTo} />
        </div>
      </div>
    </div>
  );
}

export default Dashboard;