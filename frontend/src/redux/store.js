import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import lockerReducer from './lockerSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    locker: lockerReducer
  }
});
