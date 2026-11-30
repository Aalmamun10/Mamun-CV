import { createSlice } from "@reduxjs/toolkit";
const authSlice = createSlice({
  name: "auth",
  initialState: { access: localStorage.getItem("lavrix_access"), username: localStorage.getItem("lavrix_username") },
  reducers: {
    loggedIn: (state, action) => { state.access = action.payload.access; state.username = action.payload.username; },
    loggedOut: state => { state.access = null; state.username = null; }
  }
});
export const { loggedIn, loggedOut } = authSlice.actions;
export default authSlice.reducer;
