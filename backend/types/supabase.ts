export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type SupabaseDb = {
  public: {
    Tables: {
      admins: {
        Row: {
          id: number
          passwordHash: string
          username: string
        }
        Insert: {
          id?: number
          passwordHash: string
          username: string
        }
        Update: {
          id?: number
          passwordHash?: string
          username?: string
        }
        Relationships: []
      }
      "audit-log": {
        Row: {
          action: SupabaseDb["public"]["Enums"]["audit_log_op"]
          id: number
          remarks: string | null
          rfid: string | null
          timestamp: string
          user_id: string
        }
        Insert: {
          action: SupabaseDb["public"]["Enums"]["audit_log_op"]
          id?: number
          remarks?: string | null
          rfid?: string | null
          timestamp?: string
          user_id: string
        }
        Update: {
          action?: SupabaseDb["public"]["Enums"]["audit_log_op"]
          id?: number
          remarks?: string | null
          rfid?: string | null
          timestamp?: string
          user_id?: string
        }
        Relationships: []
      }
      "carry-forward-records": {
        Row: {
          id: number
          rfid: string
          usage_time: number
        }
        Insert: {
          id?: number
          rfid: string
          usage_time?: number
        }
        Update: {
          id?: number
          rfid?: string
          usage_time?: number
        }
        Relationships: []
      }
      records: {
        Row: {
          id: number
          operation: SupabaseDb["public"]["Enums"]["record_op"]
          rfid: string
          timestamp: string
        }
        Insert: {
          id?: number
          operation?: SupabaseDb["public"]["Enums"]["record_op"]
          rfid: string
          timestamp: string
        }
        Update: {
          id?: number
          operation?: SupabaseDb["public"]["Enums"]["record_op"]
          rfid?: string
          timestamp?: string
        }
        Relationships: []
      }
      "report-generation-log": {
        Row: {
          generated_at: string | null
          id: number
          ref_time: string
        }
        Insert: {
          generated_at?: string | null
          id?: number
          ref_time: string
        }
        Update: {
          generated_at?: string | null
          id?: number
          ref_time?: string
        }
        Relationships: []
      }
      "rfid-cards": {
        Row: {
          disabled: boolean
          pyccode: string | null
          rfid: string
        }
        Insert: {
          disabled?: boolean
          pyccode?: string | null
          rfid: string
        }
        Update: {
          disabled?: boolean
          pyccode?: string | null
          rfid?: string
        }
        Relationships: []
      }
      students: {
        Row: {
          cls: string
          clsnum: number
          ename: string
          id: number
          pyccode: string
          schyear: number
        }
        Insert: {
          cls: string
          clsnum: number
          ename: string
          id?: number
          pyccode: string
          schyear: number
        }
        Update: {
          cls?: string
          clsnum?: number
          ename?: string
          id?: number
          pyccode?: string
          schyear?: number
        }
        Relationships: []
      }
      teachers: {
        Row: {
          ename: string
          pyccode: string
        }
        Insert: {
          ename: string
          pyccode: string
        }
        Update: {
          ename?: string
          pyccode?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_get_analytics: {
        Args: Record<PropertyKey, never>
        Returns: {
          day_users: number
          week_users: number
          month_users: number
          day_distrib: string[]
          week_distrib: string[]
          month_distrib: string[]
        }[]
      }
      admin_get_recent_logs: {
        Args: {
          size?: number
        }
        Returns: {
          recordid: number
          _timestamp: string
          rfid: string
          operation: SupabaseDb["public"]["Enums"]["record_op"]
          pyccode: string
          cls: string
          clsnum: number
          ename: string
        }[]
      }
      admin_get_usage_chart_data: {
        Args: Record<PropertyKey, never>
        Returns: {
          count: number
          hour: number
          minute: number
        }[]
      }
      authorize_device: {
        Args: {
          _rfid: string
        }
        Returns: boolean
      }
      clear_current_users: {
        Args: {
          manual?: boolean
        }
        Returns: number
      }
      gen_dummies: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      gen_dummies_rfid: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      generate_report: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      get_card: {
        Args: {
          _rfid: string
        }
        Returns: {
          rfid: string
          pyccode: string
          status: SupabaseDb["public"]["Enums"]["user_status"]
        }[]
      }
      get_cards: {
        Args: Record<PropertyKey, never>
        Returns: {
          rfid: string
          pyccode: string
          status: SupabaseDb["public"]["Enums"]["user_status"]
        }[]
      }
      get_current_users: {
        Args: {
          query_time?: string
        }
        Returns: {
          rfid: string
          pyccode: string
          cls: string
          clsnum: number
          ename: string
          in_time: string
        }[]
      }
      get_leaderboard: {
        Args: {
          from_idx: number
          to_idx: number
          filter_forms?: string[]
        }
        Returns: {
          pyccode: string
          cls: string
          clsnum: number
          ename: string
          usage_time: number
        }[]
      }
      get_partial_leaderboard: {
        Args: {
          from_time: string
          to_time: string
          from_idx: number
          to_idx: number
          filter_forms?: string[]
          allow_carry_on?: boolean
        }
        Returns: {
          pyccode: string
          cls: string
          clsnum: number
          ename: string
          usage_time: number
        }[]
      }
      get_status: {
        Args: {
          _rfid: string
        }
        Returns: SupabaseDb["public"]["Enums"]["user_status"]
      }
      get_usage_chart_data: {
        Args: Record<PropertyKey, never>
        Returns: {
          count: number
        }[]
      }
      insert_record: {
        Args: {
          _rfid: string
          _timestamp: string
          _operation: SupabaseDb["public"]["Enums"]["record_op"]
        }
        Returns: {
          rfid: string
          pyccode: string
          cls: string
          clsnum: number
          ename: string
          status: SupabaseDb["public"]["Enums"]["user_status"]
          duration: number
        }[]
      }
    }
    Enums: {
      audit_log_op:
        | "AUTHORIZE_DEVICE"
        | "ADMIN_LOGIN"
        | "ADMIN_LOGOUT"
        | "OTHER"
      record_op: "IN" | "OUT" | "MAN_IN" | "MAN_OUT" | "NO_OP" | "TIMEOUT"
      user_status: "ACTIVE" | "INACTIVE" | "NULL"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type PublicSchema = SupabaseDb[Extract<keyof SupabaseDb, "public">]

export type Tables<
  PublicTableNameOrOptions extends
    | keyof (PublicSchema["Tables"] & PublicSchema["Views"])
    | { schema: keyof SupabaseDb },
  TableName extends PublicTableNameOrOptions extends { schema: keyof SupabaseDb }
    ? keyof (SupabaseDb[PublicTableNameOrOptions["schema"]]["Tables"] &
        SupabaseDb[PublicTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof SupabaseDb }
  ? (SupabaseDb[PublicTableNameOrOptions["schema"]]["Tables"] &
      SupabaseDb[PublicTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : PublicTableNameOrOptions extends keyof (PublicSchema["Tables"] &
        PublicSchema["Views"])
    ? (PublicSchema["Tables"] &
        PublicSchema["Views"])[PublicTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  PublicTableNameOrOptions extends
    | keyof PublicSchema["Tables"]
    | { schema: keyof SupabaseDb },
  TableName extends PublicTableNameOrOptions extends { schema: keyof SupabaseDb }
    ? keyof SupabaseDb[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof SupabaseDb }
  ? SupabaseDb[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema["Tables"]
    ? PublicSchema["Tables"][PublicTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  PublicTableNameOrOptions extends
    | keyof PublicSchema["Tables"]
    | { schema: keyof SupabaseDb },
  TableName extends PublicTableNameOrOptions extends { schema: keyof SupabaseDb }
    ? keyof SupabaseDb[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof SupabaseDb }
  ? SupabaseDb[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema["Tables"]
    ? PublicSchema["Tables"][PublicTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  PublicEnumNameOrOptions extends
    | keyof PublicSchema["Enums"]
    | { schema: keyof SupabaseDb },
  EnumName extends PublicEnumNameOrOptions extends { schema: keyof SupabaseDb }
    ? keyof SupabaseDb[PublicEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = PublicEnumNameOrOptions extends { schema: keyof SupabaseDb }
  ? SupabaseDb[PublicEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : PublicEnumNameOrOptions extends keyof PublicSchema["Enums"]
    ? PublicSchema["Enums"][PublicEnumNameOrOptions]
    : never
