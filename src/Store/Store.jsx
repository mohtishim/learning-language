import { configureStore } from "@reduxjs/toolkit";
import vocabReducer from "./Slices/VocabSlice";

export const store = configureStore({
  reducer: {
    vocabReducer,
  },
});
