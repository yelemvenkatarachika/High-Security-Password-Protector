import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  passwords: [],
  banks: [],
  files: [],
  loading: false,
  error: null
};

export const lockerSlice = createSlice({
  name: 'locker',
  initialState,
  reducers: {
    fetchStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchSuccess: (state, action) => {
      const { type, data } = action.payload;
      state[type] = data;
      state.loading = false;
    },
    fetchFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    addItem: (state, action) => {
      const { type, item } = action.payload;
      state[type].push(item);
    },
    removeItem: (state, action) => {
      const { type, id } = action.payload;
      state[type] = state[type].filter(item => item.id !== id);
    }
  }
});

export const { fetchStart, fetchSuccess, fetchFailure, addItem, removeItem } = lockerSlice.actions;
export default lockerSlice.reducer;
