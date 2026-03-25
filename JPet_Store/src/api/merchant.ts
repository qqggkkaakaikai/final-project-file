import http from './http'
import type {
  MerchantAuthPayload,
  MerchantOrder,
  MerchantProductItem,
  MerchantProfile,
  MerchantProfilePayload,
  MerchantSpuListQuery,
  MerchantSpu,
  MerchantStats,
  PageQuery,
  PageResult,
} from '@/types/merchant'

function unwrap<T = unknown>(response: any): T {
  const data = response?.data
  if (data && typeof data === 'object' && 'data' in data) {
    return data.data as T
  }
  return data as T
}

function unwrapPage<T = unknown>(response: any): PageResult<T> {
  const raw = unwrap<any>(response)
  if (Array.isArray(raw)) {
    return {
      list: raw as T[],
      total: raw.length,
      page: 1,
      size: raw.length || 10,
    }
  }
  const list = Array.isArray(raw?.list) ? raw.list : []
  return {
    list,
    total: Number(raw?.total ?? list.length ?? 0),
    page: Number(raw?.page ?? 1),
    size: Number(raw?.size ?? 10),
  }
}

function mapSpuStatusToUI(status?: string): string {
  const s = String(status ?? '').trim()
  switch (s) {
    case 'taken_down':
      return '已下架'
    case 'published':
      return '已上架'
    case 'pending':
      return 'pending'
    case 'rejected':
      return 'rejected'
    case 'draft':
      return 'draft'
    default:
      return s || ''
  }
}

function mapSpuStatusFromUI(status?: string): string {
  const s = String(status ?? '').trim()
  switch (s) {
    case '待审核':
    case 'reviewing':
    case 'pending':
      return 'pending'
    case '已上架':
    case 'published':
      return 'published'
    case '已下架':
    case 'taken_down':
      return 'taken_down'
    case '已拒绝':
    case 'rejected':
      return 'rejected'
    case '草稿':
    case 'draft':
      return 'draft'
    default:
      return s || 'draft'
  }
}

function toStringValue(v: unknown): string {
  if (v === null || v === undefined) return ''
  return String(v)
}

function parseCombination(combination: unknown): { keys: string[]; values: Record<string, string> } {
  const text = String(combination ?? '').trim()
  const values: Record<string, string> = {}
  const keys: string[] = []
  if (!text) return { keys, values }
  const parts = text
    .split('/')
    .map((x) => x.trim())
    .filter(Boolean)
  for (const part of parts) {
    const idx = part.indexOf('=')
    if (idx < 0) continue
    const k = part.slice(0, idx).trim()
    const v = part.slice(idx + 1).trim()
    if (!k) continue
    if (!keys.includes(k)) keys.push(k)
    values[k] = v
  }
  return { keys, values }
}

function buildCombination(coreKeys: unknown, attributeValues: unknown): string {
  const keys = Array.isArray(coreKeys) ? coreKeys.map((k) => String(k)).filter(Boolean) : []
  const av = attributeValues && typeof attributeValues === 'object' ? (attributeValues as any) : {}
  if (!keys.length) return ''
  return keys
    .map((k) => `${k}=${toStringValue(av?.[k])}`)
    .join(' / ')
}

function sumNumber(list: unknown[], pick: (x: any) => unknown): number {
  let s = 0
  for (const item of list) {
    const v = pick(item)
    const n = Number(v ?? 0)
    if (Number.isFinite(n)) s += n
  }
  return s
}

async function getMerchantProductDetail(productId: string | number) {
  return http.get(`/merchant/products/${productId}`).then((res) => unwrap<any>(res))
}

export const merchantApi = {
  getProfile() {
    return http.get('/api/merchant/profile').then((res) => unwrap<MerchantProfile>(res))
  },
  updateProfile(payload: MerchantProfilePayload) {
    return http.put('/api/merchant/profile', payload).then((res) => unwrap<MerchantProfile>(res))
  },
  getStats() {
    return http.get('/api/merchant/stats').then((res) => unwrap<MerchantStats>(res))
  },
  submitAuth(payload: MerchantAuthPayload) {
    const form = new FormData()
    form.append('companyName', payload.companyName)
    form.append('certificate', payload.certificate)
    return http.post('/api/merchant/auth/apply', form).then((res) => unwrap(res))
  },
}

export const merchantOrderApi = {
  list(params: PageQuery & Record<string, any> = {}) {
    return http.get('/api/merchant/orders', { params }).then((res) => unwrapPage<MerchantOrder>(res))
  },
  listHistory(params: PageQuery & Record<string, any> = {}) {
    return http.get('/api/merchant/orders/history', { params }).then((res) => unwrapPage<MerchantOrder>(res))
  },
}

export const merchantProductAuditApi = {
  async listPending() {
    return listAuditProductsByStatus('pending')
  },
  async listOffShelf() {
    return listAuditProductsByStatus('taken_down')
  },
  async listRejected() {
    return listAuditProductsByStatus('rejected')
  },

  async create(payload: Record<string, any>) {
    const dto = await buildCreateOrUpdateProductSpuDTO(payload, null)
    const res = await http.post('/merchant/products/spu', dto).then((r) => unwrap<any>(r))
    const productId = res?.productId ?? res?.id ?? null
    return { id: productId }
  },

  async update(id: string | number, payload: Record<string, any>) {
    const dto = await buildCreateOrUpdateProductSpuDTO(payload, id)
    await http.put('/merchant/products/spu', dto).then((r) => unwrap<any>(r))
    return {}
  },

  async withdraw(id: string | number) {
    const dto = {
      id: Number(id),
      status: 'draft',
    }
    await http.put('/merchant/products/spu', dto).then((r) => unwrap<any>(r))
    return null
  },
}

export const merchantSpuApi = {
  async list(params: MerchantSpuListQuery = {}): Promise<PageResult<MerchantSpu>> {
    const page = Number(params.page ?? 1)
    const size = Number(params.size ?? 10)
    const keyword = String(params.keyword ?? '').trim()
    const tags = params.category && params.category !== '全部' ? [params.category] : []
    const vo = await http
      .post('/merchant/products', {
        page,
        size,
        status: 'all',
        tags,
        keyword,
      })
      .then((r) => unwrap<any>(r))

    const base = Array.isArray(vo?.products) ? vo.products : []
    const details = await Promise.all(base.map((p) => getMerchantProductDetail(p.id)))
    const list = details.map(toMerchantSpu)
    const pageTotal = Number(vo?.pageTotal ?? 1)
    return {
      list,
      page,
      size,
      total: pageTotal * size,
    }
  },

  async getById(id: string | number): Promise<MerchantSpu> {
    const detail = await getMerchantProductDetail(id)
    return toMerchantSpu(detail)
  },

  async update(id: string | number, payload: Partial<MerchantSpu>) {
    const dto = {
      id: Number(id),
      status: mapSpuStatusFromUI((payload as any)?.status),
    }
    await http.put('/merchant/products/spu', dto).then((r) => unwrap<any>(r))
    return null
  },

  // 以下 create/remove 在当前合并的“商家主界面”路径里未必会被调用
  async create(_payload: MerchantSpu) {
    throw new Error('merchantSpuApi.create 未配置（请改用 ProductAuditView 的 create）')
  },

  async remove(id: string | number) {
    await http
      .delete('/merchant/products/spu', { data: [Number(id)] })
      .then((r) => unwrap<any>(r))
    return null
  },
}

function toMerchantSpu(detail: any): MerchantSpu {
  const statusUI = mapSpuStatusToUI(detail?.status)
  const coreKeys = Array.isArray(detail?.coreAttributes) ? detail.coreAttributes : []
  const skus = Array.isArray(detail?.skus) ? detail.skus : []
  const totalStock = sumNumber(skus, (s) => s?.stock)

  return {
    id: detail?.id,
    name: detail?.name,
    description: detail?.description,
    image: detail?.imageUrl,
    price: Number(detail?.minPrice ?? 0),
    minPrice: Number(detail?.minPrice ?? 0),
    stock: totalStock,
    purchaseCount: Number(detail?.sales ?? 0),
    heatScore: Number(detail?.sales ?? 0),
    category: detail?.tags?.[0] ?? '全部',
    specifications: skus.map((sku) => buildCombination(coreKeys, sku?.attributeValues ?? {})).filter(Boolean),
    status: statusUI === '已下架' ? '已下架' : '已上架',
    tags: detail?.tags ?? [],
    skus: skus.map((sku) => {
      const attrs = sku?.attributeValues && typeof sku.attributeValues === 'object' ? sku.attributeValues : {}
      const attributes: Record<string, string> = {}
      for (const [k, v] of Object.entries(attrs)) attributes[k] = toStringValue(v)
      return {
        id: sku?.id,
        image: sku?.imageUrl,
        price: Number(sku?.price ?? 0),
        stock: Number(sku?.stock ?? 0),
        status: sku?.status === 'available' ? '可售卖' : '不可售卖',
        attributes,
      }
    }),
  } as any
}

function toMerchantProductItem(detail: any): MerchantProductItem & { variantPrices?: any[] } {
  const coreKeys = Array.isArray(detail?.coreAttributes) ? detail.coreAttributes : []
  const skus = Array.isArray(detail?.skus) ? detail.skus : []

  const variantPrices = skus
    .map((sku) => {
      const combination = buildCombination(coreKeys, sku?.attributeValues ?? {})
      if (!combination) return null
      return { combination, price: Number(sku?.price ?? 0) }
    })
    .filter(Boolean) as Array<{ combination: string; price: number }>

  const specs = Array.from(new Set(variantPrices.map((v) => v.combination)))

  const stock = sumNumber(skus, (s) => s?.stock)
  const statusUI = mapSpuStatusToUI(detail?.status)

  return {
    id: detail?.id,
    name: detail?.name,
    image: detail?.imageUrl,
    price: Number(detail?.minPrice ?? 0),
    stock,
    description: detail?.description,
    status: statusUI,
    submittedBy: '当前运营',
    submittedAt: String(detail?.updateTime ?? detail?.createTime ?? ''),
    specifications: specs,
    reason: detail?.auditReason ?? '',
    variantPrices,
  } as any
}

async function listAuditProductsByStatus(beStatus: string) {
  const page = 1
  const size = 50
  const vo = await http
    .post('/merchant/products', {
      page,
      size,
      status: beStatus,
      tags: [],
      keyword: '',
    })
    .then((r) => unwrap<any>(r))

  const base = Array.isArray(vo?.products) ? vo.products : []
  const details = await Promise.all(base.map((p) => getMerchantProductDetail(p.id)))
  const list = details.map(toMerchantProductItem)
  return { list, total: list.length, page: 1, size }
}

async function buildCreateOrUpdateProductSpuDTO(payload: Record<string, any>, id: string | number | null) {
  const variantPrices: Array<{ combination: string; price: number }> = Array.isArray(payload?.variantPrices)
    ? payload.variantPrices
    : []

  const specs: string[] = Array.isArray(payload?.specifications) ? payload.specifications : []
  const firstCombo = variantPrices[0]?.combination ?? specs[0] ?? ''
  const parsed = parseCombination(firstCombo)
  const coreAttributes = parsed.keys

  const keys = coreAttributes.length ? coreAttributes : ['规格']
  const tags = Array.isArray(payload?.tags) ? payload.tags : []

  const stock = Number(payload?.stock ?? 0)
  const skus =
    variantPrices.length > 0
      ? variantPrices.map((row) => {
          const { values } = parseCombination(row.combination)
          return {
            id: null,
            attributeValues: values,
            status: 'available',
            imageUrl: null,
            price: Number(row.price ?? 0),
            stock: Math.floor(stock),
          }
        })
      : []

  // 后端创建 SPU 必须 imageUrl 不为空；前端 create 目前不传，所以兜底一个默认
  const imageUrl = payload?.imageUrl || payload?.image || payload?.imageUrl || 'images/default-product.png'

  if (id == null) {
    return {
      name: String(payload?.name ?? ''),
      description: payload?.description ?? '',
      imageUrl,
      status: mapSpuStatusFromUI(payload?.status),
      coreAttributes: keys,
      tags,
      skus,
    }
  }

  return {
    id: Number(id),
    name: payload?.name,
    description: payload?.description,
    imageUrl: payload?.imageUrl || undefined,
    status: payload?.status ? mapSpuStatusFromUI(payload.status) : undefined,
    // 反转 coreAttributes，强制 caChanged，从而允许 SKU 重建（避免需要 SKU id）
    coreAttributes: [...keys].reverse(),
    tags,
    skus,
  }
}
