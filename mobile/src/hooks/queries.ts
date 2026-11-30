import { keepPreviousData, useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { doc, onSnapshot } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { db } from '@/lib/firebase';
import type {
  Address, AddressInput, AppNotification, Category, CheckoutResponse, DealerApplication, Order, Product,
  ProductPage, Quote, ServiceBooking,
} from '@/lib/types';
import { useAuthStore } from '@/store/auth';

/** Prices depend on the role, so every catalog query key includes it. */
const useRoleKey = () => useAuthStore((s) => s.profile?.role ?? 'GUEST');

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await api.get<Category[]>('/public/categories')).data,
    staleTime: 10 * 60_000,
  });
}

export function useProducts(params: { category?: string; keyword?: string; sortBy?: string }) {
  const role = useRoleKey();
  return useInfiniteQuery({
    queryKey: ['products', role, params],
    initialPageParam: 0,
    queryFn: async ({ pageParam }) =>
      (await api.get<ProductPage>('/public/products', { params: { ...params, pageNumber: pageParam, pageSize: 20 } })).data,
    getNextPageParam: (last) => (last.lastPage ? undefined : last.pageNumber + 1),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
}

export function useProductList(params: { category?: string; sortBy?: string; pageSize?: number }) {
  const role = useRoleKey();
  return useQuery({
    queryKey: ['product-list', role, params],
    queryFn: async () =>
      (await api.get<ProductPage>('/public/products', { params: { ...params, pageSize: params.pageSize ?? 10 } })).data.content,
    staleTime: 60_000,
  });
}

export function useProduct(id?: string) {
  const role = useRoleKey();
  return useQuery({
    queryKey: ['product', role, id],
    queryFn: async () => (await api.get<Product>(`/public/products/${id}`)).data,
    enabled: !!id,
  });
}

export function useQuote(items: { productId: string; quantity: number }[]) {
  const role = useRoleKey();
  return useQuery({
    queryKey: ['quote', role, items],
    queryFn: async () => (await api.post<Quote>('/cart/quote', { items })).data,
    enabled: items.length > 0,
    placeholderData: keepPreviousData,
  });
}

export function useAddresses() {
  return useQuery({ queryKey: ['addresses'], queryFn: async () => (await api.get<Address[]>('/addresses')).data });
}

export function useSaveAddress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id?: string; data: AddressInput }) =>
      (id ? await api.put<Address>(`/addresses/${id}`, data) : await api.post<Address>('/addresses', data)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['addresses'] }),
  });
}

export function useDeleteAddress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => api.delete(`/addresses/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['addresses'] }),
  });
}

export function useCheckout() {
  return useMutation({
    mutationFn: async (body: {
      items: { productId: string; quantity: number }[];
      addressId: string;
      paymentMethod: 'COD' | 'RAZORPAY';
      notes?: string;
    }) => (await api.post<CheckoutResponse>('/orders/checkout', body)).data,
  });
}

export function useMyOrders() {
  return useQuery({ queryKey: ['orders'], queryFn: async () => (await api.get<Order[]>('/orders/my')).data });
}

/**
 * Order detail: first loaded through the API, then kept live with a Firestore listener,
 * so when the admin marks it "Shipped" the timeline updates on the phone instantly.
 */
export function useLiveOrder(id?: string) {
  const query = useQuery({
    queryKey: ['order', id],
    queryFn: async () => (await api.get<Order>(`/orders/${id}`)).data,
    enabled: !!id,
  });
  const [live, setLive] = useState<Partial<Order> | null>(null);
  useEffect(() => {
    if (!id) return;
    return onSnapshot(
      doc(db, 'orders', id),
      (snap) => snap.exists() && setLive(snap.data() as Partial<Order>),
      () => undefined, // rules may deny before the role claim refreshes - API data is still shown
    );
  }, [id]);
  const data = query.data && live ? ({ ...query.data, status: live.status ?? query.data.status, statusHistory: live.statusHistory ?? query.data.statusHistory, paymentStatus: live.paymentStatus ?? query.data.paymentStatus } as Order) : query.data;
  return { ...query, data };
}

export function useCancelOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => (await api.post<Order>(`/orders/${id}/cancel`)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['orders'] });
      qc.invalidateQueries({ queryKey: ['order'] });
    },
  });
}

export function useMyBookings() {
  return useQuery({ queryKey: ['bookings'], queryFn: async () => (await api.get<ServiceBooking[]>('/service-bookings/my')).data });
}

export function useCreateBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: {
      serviceType: string; productName: string; issueDescription?: string; preferredDate: string; timeSlot: string; addressId: string;
    }) => (await api.post<ServiceBooking>('/service-bookings', body)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['bookings'] }),
  });
}

export function useCancelBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => (await api.post<ServiceBooking>(`/service-bookings/${id}/cancel`)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['bookings'] }),
  });
}

export function useNotifications() {
  return useQuery({
    queryKey: ['notifications'],
    queryFn: async () => (await api.get<AppNotification[]>('/notifications')).data,
    refetchInterval: 30_000,
  });
}

export function useMarkAllRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => api.put('/notifications/read-all'),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });
}

export function useMyDealerApplication() {
  return useQuery({
    queryKey: ['dealer-application'],
    queryFn: async () => {
      const res = await api.get<DealerApplication>('/dealer/applications/me');
      return res.status === 204 ? null : res.data;
    },
  });
}

export function useApplyDealer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: {
      businessName: string; gstNumber?: string; phone: string; city: string; businessAddress: string; yearsInBusiness?: string; message?: string;
    }) => (await api.post<DealerApplication>('/dealer/applications', body)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['dealer-application'] }),
  });
}
