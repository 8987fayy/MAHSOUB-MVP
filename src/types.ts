export type Plan = 'free' | 'plus' | 'annual'
export interface Purchase { id: string; store: string; item: string; amount: number; carrier: string; origin: string; eta_days: number; created_at: string }
export interface Claim { id: string; purchase_id: string | null; reason: string; details: string; created_at: string }
export const ORIGINS: Record<string, [number, number]> = { Shenzhen: [22.54, 114.06], Dubai: [25.2, 55.27], Istanbul: [41.01, 28.97], London: [51.5, -0.12], 'New York': [40.71, -74.0] }
export const KUWAIT: [number, number] = [29.3759, 47.9774]
