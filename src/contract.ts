import type { ReactNode } from 'react'
export const pages = [
  'Home',
  'Inbox',
  'Planner',
  'Calendar',
  'Notes',
  'Fitness',
  'Nutrition',
  'Wardrobe',
  'Shopping',
  'Finance',
  'Entertainment',
  'Collections',
  'Inventory',
  'Settings',
] as const
export type Page = (typeof pages)[number]
export interface Appearance {
  dark: boolean
  reduced: boolean
  toggleTheme: () => void
}
export interface LandingProps extends Appearance {
  local: boolean
  onAuth: (
    mode: 'browser' | 'login' | 'signup' | 'github' | 'google',
    email?: string,
    password?: string,
  ) => Promise<void>
  error: string
  busy: boolean
  legal: (page: 'Privacy' | 'Terms') => void
}
export interface Navigation {
  go: (page: Page) => void
  enabled: Page[]
  name: string
  capture: () => void
  search: () => void
}
export interface ShellProps extends Navigation, Appearance {
  page: Page
  reminders: number
  children: ReactNode
  logout: () => void
}
export interface HomeProps extends Navigation {
  incomplete?: boolean
  today: string
  tasks: { id: string; title: string; done: boolean; time: string }[]
  complete: (id: string) => void
  add: (page: Page) => void
  calories: number
  protein: number
  water: number
  workouts: number
  sets: number
  spent: string
  budget: string
  budgetRatio: number
  inbox: { title: string; id: string }[]
  agenda: { title: string; time: string }[]
}
