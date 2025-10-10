// context/OrdersContext.tsx
import React, { createContext, ReactNode, useContext, useState } from "react";
import { v4 as uuidv4 } from "uuid";

type OrderItem = {
  id: string;
  title: string;
  price: number | string;
  qty: number;
  image?: any;
};

type Order = {
  id: string;
  createdAt: string;
  items: OrderItem[];
  total: number;
  status?: string;
};

type OrdersContextType = {
  orders: Order[];
  addOrder: (items: OrderItem[], total: number) => Order;
  clearOrders: () => void;
};

const OrdersContext = createContext<OrdersContextType | undefined>(undefined);

export const OrdersProvider = ({ children }: { children: ReactNode }) => {
  const [orders, setOrders] = useState<Order[]>([]);

  const addOrder = (items: OrderItem[], total: number) => {
    const newOrder: Order = {
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      items,
      total,
    };
    setOrders((s) => [newOrder, ...s]);
    return newOrder;
  };

  const clearOrders = () => setOrders([]);

  return (
    <OrdersContext.Provider value={{ orders, addOrder, clearOrders }}>
      {children}
    </OrdersContext.Provider>
  );
};

export const useOrders = () => {
  const ctx = useContext(OrdersContext);
  if (!ctx) throw new Error("useOrders must be used inside OrdersProvider");
  return ctx;
};
