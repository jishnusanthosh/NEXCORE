import {createSlice} from '@reduxjs/toolkit';


const initialState = {
    user:null,
    isAuthenticated:false,
    status:'idle',
    error:null
}


const authSlice = createSlice({
    name:'auth',
    initialState,

    reducers:{
        loginSucess:(state,action)=>{
            state.user = action.payload;
            state.isAuthenticated = true;
         
        },
        
        logout:(state)=>{
            state.user = null;
            state.isAuthenticated = false;
            state.status = 'idle';
            state.error = null;

        },
    },
});

export const {loginSucess,logout} = authSlice.actions;
export default authSlice.reducer;


