import React, { createContext, useContext, useReducer, useEffect } from 'react';

// Initial state
const initialState = {
  apiKeys: {
    gemini: '',
    x: '',
    reddit_id: '',
    reddit_secret: '',
    news: '',
    google_api_key: '',
    google_search_engine_id: '',
    linkedin_access_token: '',
    linkedin_company_id: ''
  },
  mentions: [],
  loading: false,
  error: null,
  filters: {
    platform: 'all',
    sentiment: 'all',
    timeRange: 'all'
  }
};

// Action types
const actionTypes = {
  SET_API_KEYS: 'SET_API_KEYS',
  SET_MENTIONS: 'SET_MENTIONS',
  ADD_MENTIONS: 'ADD_MENTIONS',
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  SET_FILTERS: 'SET_FILTERS',
  CLEAR_ERROR: 'CLEAR_ERROR'
};

// Reducer
const appReducer = (state, action) => {
  switch (action.type) {
    case actionTypes.SET_API_KEYS:
      return {
        ...state,
        apiKeys: { ...state.apiKeys, ...action.payload }
      };
    case actionTypes.SET_MENTIONS:
      return {
        ...state,
        mentions: action.payload
      };
    case actionTypes.ADD_MENTIONS:
      return {
        ...state,
        mentions: [...state.mentions, ...action.payload]
      };
    case actionTypes.SET_LOADING:
      return {
        ...state,
        loading: action.payload
      };
    case actionTypes.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        loading: false
      };
    case actionTypes.SET_FILTERS:
      return {
        ...state,
        filters: { ...state.filters, ...action.payload }
      };
    case actionTypes.CLEAR_ERROR:
      return {
        ...state,
        error: null
      };
    default:
      return state;
  }
};

// Context
const AppContext = createContext();

// Provider component
export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Load data from localStorage on mount
  useEffect(() => {
    const savedApiKeys = localStorage.getItem('leapFinanceApiKeys');
    const savedMentions = localStorage.getItem('leapFinanceMentions');

    if (savedApiKeys) {
      dispatch({
        type: actionTypes.SET_API_KEYS,
        payload: JSON.parse(savedApiKeys)
      });
    }

    if (savedMentions) {
      dispatch({
        type: actionTypes.SET_MENTIONS,
        payload: JSON.parse(savedMentions)
      });
    }
  }, []);

  // Save to localStorage when data changes
  useEffect(() => {
    localStorage.setItem('leapFinanceApiKeys', JSON.stringify(state.apiKeys));
  }, [state.apiKeys]);

  useEffect(() => {
    localStorage.setItem('leapFinanceMentions', JSON.stringify(state.mentions));
  }, [state.mentions]);

  // Actions
  const actions = {
    setApiKeys: (keys) => {
      dispatch({
        type: actionTypes.SET_API_KEYS,
        payload: keys
      });
    },
    
    setMentions: (mentions) => {
      dispatch({
        type: actionTypes.SET_MENTIONS,
        payload: mentions
      });
    },
    
    addMentions: (mentions) => {
      dispatch({
        type: actionTypes.ADD_MENTIONS,
        payload: mentions
      });
    },
    
    setLoading: (loading) => {
      dispatch({
        type: actionTypes.SET_LOADING,
        payload: loading
      });
    },
    
    setError: (error) => {
      dispatch({
        type: actionTypes.SET_ERROR,
        payload: error
      });
    },
    
    setFilters: (filters) => {
      dispatch({
        type: actionTypes.SET_FILTERS,
        payload: filters
      });
    },
    
    clearError: () => {
      dispatch({
        type: actionTypes.CLEAR_ERROR
      });
    }
  };

  return (
    <AppContext.Provider value={{ state, actions }}>
      {children}
    </AppContext.Provider>
  );
};

// Custom hook to use the context
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
