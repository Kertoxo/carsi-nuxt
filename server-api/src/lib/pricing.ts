// Kampanya motoru: o an aktif kampanyalar ve ürünün kampanyalı fiyatı.
// Bir ürüne birden fazla kampanya uyarsa EN YÜKSEK indirim uygulanır; indirimler toplanmaz.
import type { AppliedCampaign, Campaign, CampaignStatus, CampaignWithStatus, Product, ProductRecord } from '../../../types/catalog'

export const round2 = (n: number): number => Math.round(n * 100) / 100

export function campaignStatus(c: Campaign, now: Date): CampaignStatus {
  if (now < new Date(c.start)) return 'planli'
  if (now >= new Date(c.end)) return 'bitti'
  return 'aktif'
}

export const withStatus = (c: Campaign, now: Date): CampaignWithStatus => ({ ...c, status: campaignStatus(c, now) })

export function activeCampaigns(list: Campaign[], now: Date): Campaign[] {
  return list.filter((c) => campaignStatus(c, now) === 'aktif')
}

export function bestCampaign(p: ProductRecord, active: Campaign[]): AppliedCampaign | null {
  let best: AppliedCampaign | null = null
  for (const c of active) {
    for (const r of c.rules) {
      const match = r.categoryId === p.categoryId || (r.productIds?.includes(p.id) ?? false)
      if (match && (!best || r.percent > best.percent)) {
        best = { id: c.id, slug: c.slug, title: c.title, badge: c.badge, percent: r.percent, endsAt: c.end }
      }
    }
  }
  return best
}

/** Ham ürüne kampanya uygular. Üstü çizili fiyat: varsa liste fiyatı, yoksa kampanya öncesi fiyat. */
export function priceProduct(p: ProductRecord, active: Campaign[], brandName: string): Product {
  const { sampleReviews: _omit, ...rest } = p
  const campaign = bestCampaign(p, active)
  if (!campaign) return { ...rest, brandName, basePrice: p.price, campaign: null }
  const price = round2(p.price * (1 - campaign.percent / 100))
  const oldPrice = p.oldPrice && p.oldPrice > p.price ? p.oldPrice : p.price
  return { ...rest, brandName, basePrice: p.price, price, oldPrice, campaign }
}
