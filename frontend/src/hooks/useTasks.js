import { useReducer, useCallback } from 'react';
import { taskService } from '../services/taskService';

const ACTIONS = {
  FETCH_START: 'FETCH_START',
  FETCH_SUCCESS: 'FETCH_SUCCESS',
  FETCH_ERROR: 'FETCH_ERROR',
  CREATE_START: 'CREATE_START',
  CREATE_SUCCESS: 'CREATE_SUCCESS',
  CREATE_ERROR: 'CREATE_ERROR',
  UPDATE_START: 'UPDATE_START',
  UPDATE_SUCCESS: 'UPDATE_SUCCESS',
  UPDATE_ERROR: 'UPDATE_ERROR',
  DELETE_START: 'DELETE_START',
  DELETE_SUCCESS: 'DELETE_SUCCESS',
  DELETE_ERROR: 'DELETE_ERROR',
  RESET_ERROR: 'RESET_ERROR',
};

const initialState = {
  tasks: [],
  loading: false,
  error: null,
  creating: false,
  updating: false,
  deleting: false,
};

function taskReducer(state, action) {
  switch (action.type) {
    case ACTIONS.FETCH_START:
      return { ...state, loading: true, error: null };
    case ACTIONS.FETCH_SUCCESS:
      return { ...state, loading: false, tasks: action.payload, error: null };
    case ACTIONS.FETCH_ERROR:
      return { ...state, loading: false, error: action.payload };

    case ACTIONS.CREATE_START:
      return { ...state, creating: true, error: null };
    case ACTIONS.CREATE_SUCCESS:
      return { ...state, creating: false, tasks: [...state.tasks, action.payload], error: null };
    case ACTIONS.CREATE_ERROR:
      return { ...state, creating: false, error: action.payload };

    case ACTIONS.UPDATE_START:
      return { ...state, updating: true, error: null };
    case ACTIONS.UPDATE_SUCCESS:
      return {
        ...state,
        updating: false,
        tasks: state.tasks.map(task =>
          task.id === action.payload.id ? action.payload : task
        ),
        error: null,
      };
    case ACTIONS.UPDATE_ERROR:
      return { ...state, updating: false, error: action.payload };

    case ACTIONS.DELETE_START:
      return { ...state, deleting: true, error: null };
    case ACTIONS.DELETE_SUCCESS:
      return {
        ...state,
        deleting: false,
        tasks: state.tasks.filter(task => task.id !== action.payload),
        error: null,
      };
    case ACTIONS.DELETE_ERROR:
      return { ...state, deleting: false, error: action.payload };

    case ACTIONS.RESET_ERROR:
      return { ...state, error: null };

    default:
      return state;
  }
}

export function useTasks() {
  const [state, dispatch] = useReducer(taskReducer, initialState);

  const fetchTasks = useCallback(async () => {
    dispatch({ type: ACTIONS.FETCH_START });
    try {
      const response = await taskService.getAllTasks();
      dispatch({ type: ACTIONS.FETCH_SUCCESS, payload: response.data });
    } catch (error) {
      console.error('Error fetching tasks:', error);
      dispatch({
        type: ACTIONS.FETCH_ERROR,
        payload: 'Failed to load tasks. Please try again.'
      });
    }
  }, []);

  const createTask = useCallback(async (taskData) => {
    dispatch({ type: ACTIONS.CREATE_START });
    try {
      const response = await taskService.createTask(taskData);
      dispatch({ type: ACTIONS.CREATE_SUCCESS, payload: response.data });
      return response.data;
    } catch (error) {
      console.error('Error creating task:', error);
      const errorMessage = error.response?.data?.detail || 'Failed to create task. Please try again.';
      dispatch({ type: ACTIONS.CREATE_ERROR, payload: errorMessage });
      throw error;
    }
  }, []);

  const updateTask = useCallback(async (id, taskData) => {
    dispatch({ type: ACTIONS.UPDATE_START });
    try {
      await taskService.updateTask(id, taskData);
      const updatedTask = { ...state.tasks.find(t => t.id === id), ...taskData };
      dispatch({ type: ACTIONS.UPDATE_SUCCESS, payload: updatedTask });
      return updatedTask;
    } catch (error) {
      console.error('Error updating task:', error);
      dispatch({
        type: ACTIONS.UPDATE_ERROR,
        payload: 'Failed to update task. Please try again.'
      });
      throw error;
    }
  }, [state.tasks]);

  const deleteTask = useCallback(async (id) => {
    dispatch({ type: ACTIONS.DELETE_START });
    try {
      await taskService.deleteTask(id);
      dispatch({ type: ACTIONS.DELETE_SUCCESS, payload: id });
    } catch (error) {
      console.error('Error deleting task:', error);
      dispatch({
        type: ACTIONS.DELETE_ERROR,
        payload: 'Failed to delete task. Please try again.'
      });
      throw error;
    }
  }, []);

  const resetError = useCallback(() => {
    dispatch({ type: ACTIONS.RESET_ERROR });
  }, []);

  return {
    tasks: state.tasks,
    loading: state.loading,
    error: state.error,
    creating: state.creating,
    updating: state.updating,
    deleting: state.deleting,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    resetError,
  };
}
