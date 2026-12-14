export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      budgets: {
        Row: {
          amount: number
          clock: string | null
          created: string
          currency: string
          day: string | null
          dismissed: boolean | null
          id: string
          notes: string | null
          photo: string | null
          reason: string | null
          rev: number
          snooze: string | null
          tags: string | null
          title: string
          updated: string
          url: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          clock?: string | null
          created: string
          currency: string
          day?: string | null
          dismissed?: boolean | null
          id: string
          notes?: string | null
          photo?: string | null
          reason?: string | null
          rev: number
          snooze?: string | null
          tags?: string | null
          title: string
          updated: string
          url?: string | null
          user_id?: string
        }
        Update: {
          amount?: number
          clock?: string | null
          created?: string
          currency?: string
          day?: string | null
          dismissed?: boolean | null
          id?: string
          notes?: string | null
          photo?: string | null
          reason?: string | null
          rev?: number
          snooze?: string | null
          tags?: string | null
          title?: string
          updated?: string
          url?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "budgets_user_id_photo_fkey"
            columns: ["user_id", "photo"]
            isOneToOne: false
            referencedRelation: "media"
            referencedColumns: ["user_id", "hash"]
          },
        ]
      }
      captures: {
        Row: {
          clock: string | null
          created: string
          day: string | null
          dismissed: boolean | null
          id: string
          notes: string | null
          ocr: string | null
          photo: string | null
          reason: string | null
          rev: number
          snooze: string | null
          tags: string | null
          title: string
          updated: string
          url: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          clock?: string | null
          created: string
          day?: string | null
          dismissed?: boolean | null
          id: string
          notes?: string | null
          ocr?: string | null
          photo?: string | null
          reason?: string | null
          rev: number
          snooze?: string | null
          tags?: string | null
          title: string
          updated: string
          url?: string | null
          user_id?: string
        }
        Update: {
          clock?: string | null
          created?: string
          day?: string | null
          dismissed?: boolean | null
          id?: string
          notes?: string | null
          ocr?: string | null
          photo?: string | null
          reason?: string | null
          rev?: number
          snooze?: string | null
          tags?: string | null
          title?: string
          updated?: string
          url?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "captures_user_id_photo_fkey"
            columns: ["user_id", "photo"]
            isOneToOne: false
            referencedRelation: "media"
            referencedColumns: ["user_id", "hash"]
          },
        ]
      }
      checklists: {
        Row: {
          clock: string | null
          created: string
          day: string | null
          dismissed: boolean | null
          id: string
          items: NonNullable<Json>
          notes: string | null
          photo: string | null
          reason: string | null
          rev: number
          snooze: string | null
          tags: string | null
          template: string | null
          title: string
          updated: string
          url: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          clock?: string | null
          created: string
          day?: string | null
          dismissed?: boolean | null
          id: string
          items: NonNullable<Json>
          notes?: string | null
          photo?: string | null
          reason?: string | null
          rev: number
          snooze?: string | null
          tags?: string | null
          template?: string | null
          title: string
          updated: string
          url?: string | null
          user_id?: string
        }
        Update: {
          clock?: string | null
          created?: string
          day?: string | null
          dismissed?: boolean | null
          id?: string
          items?: NonNullable<Json>
          notes?: string | null
          photo?: string | null
          reason?: string | null
          rev?: number
          snooze?: string | null
          tags?: string | null
          template?: string | null
          title?: string
          updated?: string
          url?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "checklists_user_id_photo_fkey"
            columns: ["user_id", "photo"]
            isOneToOne: false
            referencedRelation: "media"
            referencedColumns: ["user_id", "hash"]
          },
          {
            foreignKeyName: "checklists_user_id_template_fkey"
            columns: ["user_id", "template"]
            isOneToOne: false
            referencedRelation: "checklists"
            referencedColumns: ["user_id", "id"]
          },
        ]
      }
      discoveries: {
        Row: {
          category: string | null
          clock: string | null
          created: string
          day: string | null
          dismissed: boolean | null
          id: string
          location: string | null
          notes: string | null
          photo: string | null
          reason: string | null
          rev: number
          snooze: string | null
          tags: string | null
          title: string
          updated: string
          url: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          clock?: string | null
          created: string
          day?: string | null
          dismissed?: boolean | null
          id: string
          location?: string | null
          notes?: string | null
          photo?: string | null
          reason?: string | null
          rev: number
          snooze?: string | null
          tags?: string | null
          title: string
          updated: string
          url?: string | null
          user_id?: string
        }
        Update: {
          category?: string | null
          clock?: string | null
          created?: string
          day?: string | null
          dismissed?: boolean | null
          id?: string
          location?: string | null
          notes?: string | null
          photo?: string | null
          reason?: string | null
          rev?: number
          snooze?: string | null
          tags?: string | null
          title?: string
          updated?: string
          url?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "discoveries_user_id_photo_fkey"
            columns: ["user_id", "photo"]
            isOneToOne: false
            referencedRelation: "media"
            referencedColumns: ["user_id", "hash"]
          },
        ]
      }
      drinks: {
        Row: {
          category: string | null
          clock: string | null
          created: string
          day: string | null
          dismissed: boolean | null
          dose: string | null
          id: string
          notes: string | null
          photo: string | null
          quantity: number | null
          reason: string | null
          rev: number
          snooze: string | null
          tags: string | null
          title: string
          updated: string
          url: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          clock?: string | null
          created: string
          day?: string | null
          dismissed?: boolean | null
          dose?: string | null
          id: string
          notes?: string | null
          photo?: string | null
          quantity?: number | null
          reason?: string | null
          rev: number
          snooze?: string | null
          tags?: string | null
          title: string
          updated: string
          url?: string | null
          user_id?: string
        }
        Update: {
          category?: string | null
          clock?: string | null
          created?: string
          day?: string | null
          dismissed?: boolean | null
          dose?: string | null
          id?: string
          notes?: string | null
          photo?: string | null
          quantity?: number | null
          reason?: string | null
          rev?: number
          snooze?: string | null
          tags?: string | null
          title?: string
          updated?: string
          url?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "drinks_user_id_photo_fkey"
            columns: ["user_id", "photo"]
            isOneToOne: false
            referencedRelation: "media"
            referencedColumns: ["user_id", "hash"]
          },
        ]
      }
      events: {
        Row: {
          clock: string | null
          created: string
          day: string | null
          dismissed: boolean | null
          ends: string | null
          id: string
          notes: string | null
          photo: string | null
          reason: string | null
          rev: number
          snooze: string | null
          tags: string | null
          title: string
          updated: string
          url: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          clock?: string | null
          created: string
          day?: string | null
          dismissed?: boolean | null
          ends?: string | null
          id: string
          notes?: string | null
          photo?: string | null
          reason?: string | null
          rev: number
          snooze?: string | null
          tags?: string | null
          title: string
          updated: string
          url?: string | null
          user_id?: string
        }
        Update: {
          clock?: string | null
          created?: string
          day?: string | null
          dismissed?: boolean | null
          ends?: string | null
          id?: string
          notes?: string | null
          photo?: string | null
          reason?: string | null
          rev?: number
          snooze?: string | null
          tags?: string | null
          title?: string
          updated?: string
          url?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "events_user_id_photo_fkey"
            columns: ["user_id", "photo"]
            isOneToOne: false
            referencedRelation: "media"
            referencedColumns: ["user_id", "hash"]
          },
        ]
      }
      foods: {
        Row: {
          basis: string
          calories: number | null
          carbs: number | null
          category: string | null
          clock: string | null
          created: string
          day: string | null
          dismissed: boolean | null
          fat: number | null
          fibre: number | null
          id: string
          notes: string | null
          photo: string | null
          protein: number | null
          quantity: number | null
          reason: string | null
          rev: number
          snooze: string | null
          status: string | null
          tags: string | null
          title: string
          updated: string
          url: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          basis: string
          calories?: number | null
          carbs?: number | null
          category?: string | null
          clock?: string | null
          created: string
          day?: string | null
          dismissed?: boolean | null
          fat?: number | null
          fibre?: number | null
          id: string
          notes?: string | null
          photo?: string | null
          protein?: number | null
          quantity?: number | null
          reason?: string | null
          rev: number
          snooze?: string | null
          status?: string | null
          tags?: string | null
          title: string
          updated: string
          url?: string | null
          user_id?: string
        }
        Update: {
          basis?: string
          calories?: number | null
          carbs?: number | null
          category?: string | null
          clock?: string | null
          created?: string
          day?: string | null
          dismissed?: boolean | null
          fat?: number | null
          fibre?: number | null
          id?: string
          notes?: string | null
          photo?: string | null
          protein?: number | null
          quantity?: number | null
          reason?: string | null
          rev?: number
          snooze?: string | null
          status?: string | null
          tags?: string | null
          title?: string
          updated?: string
          url?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "foods_user_id_photo_fkey"
            columns: ["user_id", "photo"]
            isOneToOne: false
            referencedRelation: "media"
            referencedColumns: ["user_id", "hash"]
          },
        ]
      }
      inventory: {
        Row: {
          category: string | null
          clock: string | null
          color: string | null
          created: string
          day: string | null
          dismissed: boolean | null
          garment: string | null
          id: string
          location: string | null
          notes: string | null
          occasion: string | null
          photo: string | null
          quantity: number
          reason: string | null
          rev: number
          season: string | null
          snooze: string | null
          status: string | null
          tags: string | null
          threshold: number | null
          title: string
          unit: string | null
          updated: string
          url: string | null
          user_id: string
          wish: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          clock?: string | null
          color?: string | null
          created: string
          day?: string | null
          dismissed?: boolean | null
          garment?: string | null
          id: string
          location?: string | null
          notes?: string | null
          occasion?: string | null
          photo?: string | null
          quantity: number
          reason?: string | null
          rev: number
          season?: string | null
          snooze?: string | null
          status?: string | null
          tags?: string | null
          threshold?: number | null
          title: string
          unit?: string | null
          updated: string
          url?: string | null
          user_id?: string
          wish?: string | null
        }
        Update: {
          category?: string | null
          clock?: string | null
          color?: string | null
          created?: string
          day?: string | null
          dismissed?: boolean | null
          garment?: string | null
          id?: string
          location?: string | null
          notes?: string | null
          occasion?: string | null
          photo?: string | null
          quantity?: number
          reason?: string | null
          rev?: number
          season?: string | null
          snooze?: string | null
          status?: string | null
          tags?: string | null
          threshold?: number | null
          title?: string
          unit?: string | null
          updated?: string
          url?: string | null
          user_id?: string
          wish?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inventory_user_id_photo_fkey"
            columns: ["user_id", "photo"]
            isOneToOne: false
            referencedRelation: "media"
            referencedColumns: ["user_id", "hash"]
          },
          {
            foreignKeyName: "inventory_user_id_wish_fkey"
            columns: ["user_id", "wish"]
            isOneToOne: true
            referencedRelation: "wishes"
            referencedColumns: ["user_id", "id"]
          },
        ]
      }
      media: {
        Row: {
          bytes: number
          hash: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bytes: number
          hash: string
          user_id?: string
        }
        Update: {
          bytes?: number
          hash?: string
          user_id?: string
        }
        Relationships: []
      }
      notes: {
        Row: {
          clock: string | null
          created: string
          day: string | null
          dismissed: boolean | null
          id: string
          notes: string | null
          photo: string | null
          pinned: boolean | null
          reason: string | null
          rev: number
          snooze: string | null
          tags: string | null
          title: string
          updated: string
          url: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          clock?: string | null
          created: string
          day?: string | null
          dismissed?: boolean | null
          id: string
          notes?: string | null
          photo?: string | null
          pinned?: boolean | null
          reason?: string | null
          rev: number
          snooze?: string | null
          tags?: string | null
          title: string
          updated: string
          url?: string | null
          user_id?: string
        }
        Update: {
          clock?: string | null
          created?: string
          day?: string | null
          dismissed?: boolean | null
          id?: string
          notes?: string | null
          photo?: string | null
          pinned?: boolean | null
          reason?: string | null
          rev?: number
          snooze?: string | null
          tags?: string | null
          title?: string
          updated?: string
          url?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notes_user_id_photo_fkey"
            columns: ["user_id", "photo"]
            isOneToOne: false
            referencedRelation: "media"
            referencedColumns: ["user_id", "hash"]
          },
        ]
      }
      outfits: {
        Row: {
          clock: string | null
          created: string
          day: string | null
          dismissed: boolean | null
          id: string
          notes: string | null
          photo: string | null
          pieces: string[]
          reason: string | null
          rev: number
          snooze: string | null
          tags: string | null
          title: string
          updated: string
          url: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          clock?: string | null
          created: string
          day?: string | null
          dismissed?: boolean | null
          id: string
          notes?: string | null
          photo?: string | null
          pieces: string[]
          reason?: string | null
          rev: number
          snooze?: string | null
          tags?: string | null
          title: string
          updated: string
          url?: string | null
          user_id?: string
        }
        Update: {
          clock?: string | null
          created?: string
          day?: string | null
          dismissed?: boolean | null
          id?: string
          notes?: string | null
          photo?: string | null
          pieces?: string[]
          reason?: string | null
          rev?: number
          snooze?: string | null
          tags?: string | null
          title?: string
          updated?: string
          url?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "outfits_user_id_photo_fkey"
            columns: ["user_id", "photo"]
            isOneToOne: false
            referencedRelation: "media"
            referencedColumns: ["user_id", "hash"]
          },
        ]
      }
      profiles: {
        Row: {
          clock: string | null
          created: string
          currency: string
          day: string | null
          dismissed: boolean | null
          hidden: string[] | null
          id: string
          notes: string | null
          photo: string | null
          reason: string | null
          reminders: boolean | null
          rev: number
          snooze: string | null
          tags: string | null
          title: string
          units: string | null
          updated: string
          url: string | null
          user_id: string
          zone: string
        }
        ComputedFields: never
        Insert: {
          clock?: string | null
          created: string
          currency: string
          day?: string | null
          dismissed?: boolean | null
          hidden?: string[] | null
          id: string
          notes?: string | null
          photo?: string | null
          reason?: string | null
          reminders?: boolean | null
          rev: number
          snooze?: string | null
          tags?: string | null
          title: string
          units?: string | null
          updated: string
          url?: string | null
          user_id?: string
          zone: string
        }
        Update: {
          clock?: string | null
          created?: string
          currency?: string
          day?: string | null
          dismissed?: boolean | null
          hidden?: string[] | null
          id?: string
          notes?: string | null
          photo?: string | null
          reason?: string | null
          reminders?: boolean | null
          rev?: number
          snooze?: string | null
          tags?: string | null
          title?: string
          units?: string | null
          updated?: string
          url?: string | null
          user_id?: string
          zone?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_user_id_photo_fkey"
            columns: ["user_id", "photo"]
            isOneToOne: false
            referencedRelation: "media"
            referencedColumns: ["user_id", "hash"]
          },
        ]
      }
      shows: {
        Row: {
          category: string | null
          clock: string | null
          created: string
          day: string | null
          dismissed: boolean | null
          id: string
          notes: string | null
          photo: string | null
          reason: string | null
          rev: number
          snooze: string | null
          status: string | null
          tags: string | null
          title: string
          updated: string
          url: string | null
          user_id: string
          year: number | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          clock?: string | null
          created: string
          day?: string | null
          dismissed?: boolean | null
          id: string
          notes?: string | null
          photo?: string | null
          reason?: string | null
          rev: number
          snooze?: string | null
          status?: string | null
          tags?: string | null
          title: string
          updated: string
          url?: string | null
          user_id?: string
          year?: number | null
        }
        Update: {
          category?: string | null
          clock?: string | null
          created?: string
          day?: string | null
          dismissed?: boolean | null
          id?: string
          notes?: string | null
          photo?: string | null
          reason?: string | null
          rev?: number
          snooze?: string | null
          status?: string | null
          tags?: string | null
          title?: string
          updated?: string
          url?: string | null
          user_id?: string
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "shows_user_id_photo_fkey"
            columns: ["user_id", "photo"]
            isOneToOne: false
            referencedRelation: "media"
            referencedColumns: ["user_id", "hash"]
          },
        ]
      }
      tasks: {
        Row: {
          clock: string | null
          created: string
          day: string | null
          dismissed: boolean | null
          done: boolean | null
          id: string
          notes: string | null
          parent: string | null
          photo: string | null
          priority: string | null
          reason: string | null
          repeat: string | null
          rev: number
          snooze: string | null
          tags: string | null
          title: string
          updated: string
          url: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          clock?: string | null
          created: string
          day?: string | null
          dismissed?: boolean | null
          done?: boolean | null
          id: string
          notes?: string | null
          parent?: string | null
          photo?: string | null
          priority?: string | null
          reason?: string | null
          repeat?: string | null
          rev: number
          snooze?: string | null
          tags?: string | null
          title: string
          updated: string
          url?: string | null
          user_id?: string
        }
        Update: {
          clock?: string | null
          created?: string
          day?: string | null
          dismissed?: boolean | null
          done?: boolean | null
          id?: string
          notes?: string | null
          parent?: string | null
          photo?: string | null
          priority?: string | null
          reason?: string | null
          repeat?: string | null
          rev?: number
          snooze?: string | null
          tags?: string | null
          title?: string
          updated?: string
          url?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tasks_user_id_parent_fkey"
            columns: ["user_id", "parent"]
            isOneToOne: true
            referencedRelation: "tasks"
            referencedColumns: ["user_id", "id"]
          },
          {
            foreignKeyName: "tasks_user_id_photo_fkey"
            columns: ["user_id", "photo"]
            isOneToOne: false
            referencedRelation: "media"
            referencedColumns: ["user_id", "hash"]
          },
        ]
      }
      transactions: {
        Row: {
          amount: number
          category: string | null
          clock: string | null
          created: string
          currency: string
          day: string | null
          dismissed: boolean | null
          id: string
          notes: string | null
          photo: string | null
          reason: string | null
          rev: number
          snooze: string | null
          status: string
          tags: string | null
          title: string
          updated: string
          url: string | null
          user_id: string
          wish: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          category?: string | null
          clock?: string | null
          created: string
          currency: string
          day?: string | null
          dismissed?: boolean | null
          id: string
          notes?: string | null
          photo?: string | null
          reason?: string | null
          rev: number
          snooze?: string | null
          status: string
          tags?: string | null
          title: string
          updated: string
          url?: string | null
          user_id?: string
          wish?: string | null
        }
        Update: {
          amount?: number
          category?: string | null
          clock?: string | null
          created?: string
          currency?: string
          day?: string | null
          dismissed?: boolean | null
          id?: string
          notes?: string | null
          photo?: string | null
          reason?: string | null
          rev?: number
          snooze?: string | null
          status?: string
          tags?: string | null
          title?: string
          updated?: string
          url?: string | null
          user_id?: string
          wish?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "transactions_user_id_photo_fkey"
            columns: ["user_id", "photo"]
            isOneToOne: false
            referencedRelation: "media"
            referencedColumns: ["user_id", "hash"]
          },
          {
            foreignKeyName: "transactions_user_id_wish_fkey"
            columns: ["user_id", "wish"]
            isOneToOne: true
            referencedRelation: "wishes"
            referencedColumns: ["user_id", "id"]
          },
        ]
      }
      wishes: {
        Row: {
          category: string | null
          clock: string | null
          created: string
          currency: string | null
          day: string | null
          dismissed: boolean | null
          id: string
          notes: string | null
          photo: string | null
          price: number | null
          reason: string | null
          rev: number
          snooze: string | null
          status: string
          tags: string | null
          title: string
          updated: string
          url: string | null
          user_id: string
          variant: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          clock?: string | null
          created: string
          currency?: string | null
          day?: string | null
          dismissed?: boolean | null
          id: string
          notes?: string | null
          photo?: string | null
          price?: number | null
          reason?: string | null
          rev: number
          snooze?: string | null
          status: string
          tags?: string | null
          title: string
          updated: string
          url?: string | null
          user_id?: string
          variant?: string | null
        }
        Update: {
          category?: string | null
          clock?: string | null
          created?: string
          currency?: string | null
          day?: string | null
          dismissed?: boolean | null
          id?: string
          notes?: string | null
          photo?: string | null
          price?: number | null
          reason?: string | null
          rev?: number
          snooze?: string | null
          status?: string
          tags?: string | null
          title?: string
          updated?: string
          url?: string | null
          user_id?: string
          variant?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "wishes_user_id_photo_fkey"
            columns: ["user_id", "photo"]
            isOneToOne: false
            referencedRelation: "media"
            referencedColumns: ["user_id", "hash"]
          },
        ]
      }
      workouts: {
        Row: {
          clock: string | null
          created: string
          day: string | null
          dismissed: boolean | null
          id: string
          notes: string | null
          photo: string | null
          reason: string | null
          rev: number
          sets: NonNullable<Json>
          snooze: string | null
          status: string
          tags: string | null
          title: string
          units: string | null
          updated: string
          url: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          clock?: string | null
          created: string
          day?: string | null
          dismissed?: boolean | null
          id: string
          notes?: string | null
          photo?: string | null
          reason?: string | null
          rev: number
          sets: NonNullable<Json>
          snooze?: string | null
          status: string
          tags?: string | null
          title: string
          units?: string | null
          updated: string
          url?: string | null
          user_id?: string
        }
        Update: {
          clock?: string | null
          created?: string
          day?: string | null
          dismissed?: boolean | null
          id?: string
          notes?: string | null
          photo?: string | null
          reason?: string | null
          rev?: number
          sets?: NonNullable<Json>
          snooze?: string | null
          status?: string
          tags?: string | null
          title?: string
          units?: string | null
          updated?: string
          url?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workouts_user_id_photo_fkey"
            columns: ["user_id", "photo"]
            isOneToOne: false
            referencedRelation: "media"
            referencedColumns: ["user_id", "hash"]
          },
        ]
      }
    }
    Views: {
      workspace: {
        Row: {
          data: Json | null
          id: string | null
          kind: string | null
          updated: string | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      apply_changes: {
        Args: { changes: Json; op_id: string }
        Returns: undefined
      }
      reserve_media: {
        Args: { key_hash: string; size_bytes: number }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const

