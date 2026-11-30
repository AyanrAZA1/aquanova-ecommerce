import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Boxes, DatabaseZap, ImageUp, Plus, Search, Trash2 } from 'lucide-react'
import { Badge, Button, Card, Drawer, Empty, ErrorBox, Input, PageHeader, Select, Spinner, Textarea, Thumb } from '../components/ui'
import { api, errorMessage } from '../lib/api'
import { cloudinaryConfigured, uploadImage } from '../lib/cloudinary'
import { inr } from '../lib/format'
import type { Product } from '../lib/types'

const CATEGORIES = [
  ['ro-purifiers', 'RO Purifiers'], ['uv-uf-purifiers', 'UV & UF Purifiers'], ['water-dispensers', 'Dispensers'],
  ['pumps', 'Pumps'], ['filters', 'Filters'], ['spares', 'Spares'],
] as const

type Form = {
  productId: string; name: string; category: string; brand: string; shortDescription: string; description: string
  mrp: string; retailPrice: string; dealerPrice: string; dealerMinQty: string; stock: string; imageUrl: string
  warrantyMonths: string; features: string; active: boolean
}

const empty: Form = {
  productId: '', name: '', category: 'ro-purifiers', brand: 'AquaNova', shortDescription: '', description: '',
  mrp: '', retailPrice: '', dealerPrice: '', dealerMinQty: '5', stock: '10', imageUrl: '', warrantyMonths: '12', features: '', active: true,
}

const toForm = (p: Product): Form => ({
  productId: p.productId, name: p.name, category: p.category, brand: p.brand ?? '', shortDescription: p.shortDescription ?? '',
  description: p.description, mrp: String(p.mrp), retailPrice: String(p.retailPrice), dealerPrice: String(p.dealerPrice),
  dealerMinQty: String(p.dealerMinQty ?? 1), stock: String(p.stock), imageUrl: p.imageUrl ?? '',
  warrantyMonths: String(p.warrantyMonths ?? 12), features: (p.features ?? []).join('\n'), active: p.active,
})

export default function ProductsPage() {
  const qc = useQueryClient()
  const { data, isLoading, error } = useQuery({
    queryKey: ['admin-products'],
    queryFn: async () => (await api.get<Product[]>('/admin/products')).data,
  })
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [editing, setEditing] = useState<{ mode: 'new' | 'edit'; form: Form; original?: Product } | null>(null)
  const [uploading, setUploading] = useState(false)

  const list = useMemo(() => {
    const q = search.toLowerCase()
    return (data ?? []).filter((p) => (!category || p.category === category) &&
      (!q || p.name.toLowerCase().includes(q) || p.productId.toLowerCase().includes(q)))
  }, [data, search, category])

  const save = useMutation({
    mutationFn: async (f: Form) => {
      const body = {
        productId: f.productId || undefined, name: f.name, category: f.category, brand: f.brand,
        shortDescription: f.shortDescription, description: f.description,
        mrp: Number(f.mrp), retailPrice: Number(f.retailPrice), dealerPrice: Number(f.dealerPrice),
        dealerMinQty: Number(f.dealerMinQty), stock: Number(f.stock), imageUrl: f.imageUrl || null,
        warrantyMonths: Number(f.warrantyMonths), active: f.active,
        features: f.features.split('\n').map((s) => s.trim()).filter(Boolean),
        specs: editing?.original?.specs, tags: editing?.original?.tags, images: editing?.original?.images,
      }
      return editing?.mode === 'edit' ? api.put(`/admin/products/${f.productId}`, body) : api.post('/admin/products', body)
    },
    onSuccess: () => { toast.success('Product saved'); setEditing(null); qc.invalidateQueries({ queryKey: ['admin-products'] }) },
    onError: (e) => toast.error(errorMessage(e)),
  })

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/admin/products/${id}`),
    onSuccess: () => { toast.success('Product deleted'); setEditing(null); qc.invalidateQueries({ queryKey: ['admin-products'] }) },
    onError: (e) => toast.error(errorMessage(e)),
  })

  const seed = useMutation({
    mutationFn: async (overwrite: boolean) => (await api.post('/admin/seed', null, { params: { overwrite } })).data,
    onSuccess: (r: { productsWritten: number; productsSkipped: number }) => {
      toast.success(`Seeded ${r.productsWritten} products (${r.productsSkipped} skipped)`)
      qc.invalidateQueries({ queryKey: ['admin-products'] })
    },
    onError: (e) => toast.error(errorMessage(e)),
  })

  const set = (patch: Partial<Form>) => editing && setEditing({ ...editing, form: { ...editing.form, ...patch } })

  const onFile = async (file?: File) => {
    if (!file) return
    setUploading(true)
    try {
      set({ imageUrl: await uploadImage(file) })
      toast.success('Image uploaded to Cloudinary')
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setUploading(false)
    }
  }

  return (
    <div>
      <PageHeader
        title="Products"
        subtitle={`${data?.length ?? 0} products · retail & wholesale pricing`}
        actions={<>
          <Button variant="secondary" loading={seed.isPending} onClick={() => {
            const overwrite = (data?.length ?? 0) > 0 && confirm('Products already exist. Overwrite them with the seed catalog (resets stock & prices)?')
            seed.mutate(overwrite)
          }}><DatabaseZap className="size-4" /> Seed catalog</Button>
          <Button onClick={() => setEditing({ mode: 'new', form: empty })}><Plus className="size-4" /> Add product</Button>
        </>}
      />
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <Input placeholder="Search products" value={search} onChange={(e) => setSearch(e.target.value)} className="w-64 pl-9" />
        </div>
        <div className="w-52">
          <Select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All categories</option>
            {CATEGORIES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </Select>
        </div>
      </div>

      <Card className="overflow-hidden">
        {error ? <ErrorBox message={errorMessage(error)} /> : isLoading ? <Spinner /> : list.length === 0 ? (
          <Empty icon={<Boxes />} title="No products" text="Click “Seed catalog” to load 60 water-purifier products." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-5 py-3">Product</th><th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3 text-right">MRP</th><th className="px-5 py-3 text-right">Retail</th>
                  <th className="px-5 py-3 text-right">Dealer</th><th className="px-5 py-3 text-right">Stock</th><th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {list.map((p) => (
                  <tr key={p.productId} onClick={() => setEditing({ mode: 'edit', form: toForm(p), original: p })} className="cursor-pointer hover:bg-slate-50">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Thumb src={p.imageUrl} alt={p.name} className="size-11" />
                        <div className="min-w-0"><p className="truncate font-semibold text-slate-800">{p.name}</p><p className="text-xs text-slate-400">{p.productId}</p></div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-slate-500">{CATEGORIES.find(([v]) => v === p.category)?.[1] ?? p.category}</td>
                    <td className="px-5 py-3 text-right text-slate-400 line-through">{inr(p.mrp)}</td>
                    <td className="px-5 py-3 text-right font-semibold">{inr(p.retailPrice)}</td>
                    <td className="px-5 py-3 text-right font-semibold text-fuchsia-700">{inr(p.dealerPrice)}<span className="block text-[10px] font-normal text-slate-400">min {p.dealerMinQty}</span></td>
                    <td className={`px-5 py-3 text-right font-semibold ${p.stock <= 5 ? 'text-rose-600' : 'text-slate-700'}`}>{p.stock}</td>
                    <td className="px-5 py-3"><Badge value={p.active ? (p.stock > 0 ? 'IN_STOCK' : 'OUT_OF_STOCK') : 'HIDDEN'} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Drawer
        open={!!editing}
        onClose={() => setEditing(null)}
        title={<p className="text-lg font-bold">{editing?.mode === 'new' ? 'New product' : editing?.form.name}</p>}
        footer={
          <div className="flex items-center justify-between">
            {editing?.mode === 'edit' ? (
              <Button variant="ghost" className="text-rose-600" loading={remove.isPending}
                onClick={() => confirm('Delete this product permanently?') && remove.mutate(editing.form.productId)}>
                <Trash2 className="size-4" /> Delete
              </Button>
            ) : <span />}
            <Button loading={save.isPending} onClick={() => editing && save.mutate(editing.form)}>Save product</Button>
          </div>
        }
      >
        {editing && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <Thumb src={editing.form.imageUrl} alt={editing.form.name || 'NP'} className="size-24" />
              <div className="space-y-2">
                <label className={`inline-flex cursor-pointer items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-semibold ring-1 ring-slate-200 hover:bg-slate-50 ${!cloudinaryConfigured ? 'pointer-events-none opacity-50' : ''}`}>
                  <ImageUp className="size-4" /> {uploading ? 'Uploading...' : 'Upload image'}
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
                </label>
                {!cloudinaryConfigured && <p className="text-xs text-amber-600">Set Cloudinary env vars to upload.</p>}
              </div>
            </div>
            <Input label="Image URL" value={editing.form.imageUrl} onChange={(e) => set({ imageUrl: e.target.value })} />
            <div className="grid grid-cols-2 gap-3">
              <Input label="Product ID" value={editing.form.productId} disabled={editing.mode === 'edit'} placeholder="auto" onChange={(e) => set({ productId: e.target.value })} />
              <Select label="Category" value={editing.form.category} onChange={(e) => set({ category: e.target.value })}>
                {CATEGORIES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </Select>
            </div>
            <Input label="Name" value={editing.form.name} onChange={(e) => set({ name: e.target.value })} />
            <div className="grid grid-cols-2 gap-3">
              <Input label="Brand" value={editing.form.brand} onChange={(e) => set({ brand: e.target.value })} />
              <Input label="Warranty (months)" type="number" value={editing.form.warrantyMonths} onChange={(e) => set({ warrantyMonths: e.target.value })} />
            </div>
            <Input label="Short description" value={editing.form.shortDescription} onChange={(e) => set({ shortDescription: e.target.value })} />
            <Textarea label="Description" value={editing.form.description} onChange={(e) => set({ description: e.target.value })} />
            <div className="grid grid-cols-3 gap-3">
              <Input label="MRP ₹" type="number" value={editing.form.mrp} onChange={(e) => set({ mrp: e.target.value })} />
              <Input label="Retail ₹" type="number" value={editing.form.retailPrice} onChange={(e) => set({ retailPrice: e.target.value })} />
              <Input label="Dealer ₹" type="number" value={editing.form.dealerPrice} onChange={(e) => set({ dealerPrice: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input label="Stock" type="number" value={editing.form.stock} onChange={(e) => set({ stock: e.target.value })} />
              <Input label="Dealer min. qty" type="number" value={editing.form.dealerMinQty} onChange={(e) => set({ dealerMinQty: e.target.value })} />
            </div>
            <Textarea label="Features (one per line)" rows={4} value={editing.form.features} onChange={(e) => set({ features: e.target.value })} />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={editing.form.active} onChange={(e) => set({ active: e.target.checked })} className="size-4 accent-cyan-600" />
              Visible in the app
            </label>
          </div>
        )}
      </Drawer>
    </div>
  )
}
