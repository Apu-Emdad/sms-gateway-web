import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { TENANTS, type TenantApiKey } from '@/shared/constants/tenants';

interface TenantState {
  apiKey: TenantApiKey;
}

const initialState: TenantState = { apiKey: TENANTS[0].apiKey };

/** The tenant whose API key every request sends. */
const tenantSlice = createSlice({
  name: 'tenant',
  initialState,
  reducers: {
    setTenant: (state, action: PayloadAction<TenantApiKey>) => {
      state.apiKey = action.payload;
    },
  },
});

export const { setTenant } = tenantSlice.actions;
export default tenantSlice.reducer;
