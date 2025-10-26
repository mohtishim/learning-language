import { db } from "@/Config/config";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { collection, query, getDocs } from "firebase/firestore";

const initialState = {
  words: [],
  isLoading: false,
  isError: false,
  isSuccess: false,
};

export const fetchVocabs = createAsyncThunk("vocabs/fetch", async () => {
  const q = query(collection(db, "words"))
  const querySnapshot = await getDocs(q);

  const words = querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));

  console.log("Fetched words:", words);

  return words; // ✅ MUST return this!
});

const vocabSlice = createSlice({
  name: "quiz",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(fetchVocabs.pending, (state, action) => {
      state.words = [];
      state.isLoading = true;
      state.isError = false;
      state.isSuccess = false;
    });
    builder.addCase(fetchVocabs.fulfilled, (state, action) => {
      state.words = action.payload;
      state.isLoading = false;
      state.isError = false;
      state.isSuccess = true;
    });
    builder.addCase(fetchVocabs.rejected, (state, action) => {
      state.words = [];
      state.isLoading = false;
      state.isError = true;
      state.isSuccess = false;
    });
  },
});




const { actions, reducer } = vocabSlice;

export default reducer;
