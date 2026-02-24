import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Sidebar from '../src/components/layout/Sidebar';
import Modal from '../src/components/ui/Modal';
import CreateTaskModal from '../src/features/tasks/components/CreateTaskModal';
import TaskGrid from '../src/features/tasks/components/TaskGrid';
import TaskStats from '../src/features/tasks/components/TaskStats';
import { useTasks } from '../src/hooks/useTasks';

const HomePage = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const {
    tasks,
    loading: tasksLoading,
    error: tasksError,
    creating,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    resetError,
  } = useTasks();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('access_token');
      const userId = localStorage.getItem('user_id');
      const username = localStorage.getItem('username');

      if (!token) {
        setLoading(false);
        router.push('/login');
      } else {
        setUser({
          id: userId,
          name: username,
          email: username
        });
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchTasks();
    }
  }, [user, fetchTasks]);

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user_id');
    localStorage.removeItem('username');
    router.push('/login');
  };

  const handleTaskCreated = async (taskData) => {
    try {
      await createTask(taskData);
      setIsModalOpen(false);
    } catch (error) {
      // Error handled by hook
    }
  };

  const handleTaskUpdate = async (taskId, updatedData) => {
    try {
      await updateTask(taskId, updatedData);
    } catch (error) {
      // Error handled by hook
    }
  };

  const handleTaskDelete = async (taskId) => {
    try {
      await deleteTask(taskId);
    } catch (error) {
      // Error handled by hook
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-3 text-gray-600 text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar user={user} onLogout={handleLogout} />

      <div className="flex-1 ml-64">
        <div className="p-8">
          <div className="mb-8 flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Task Dashboard</h1>
              <p className="text-gray-600">Manage and track your tasks efficiently</p>
            </div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors shadow-sm"
            >
              + New Task
            </button>
          </div>

          <TaskStats tasks={tasks} />

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">All Tasks</h2>
            <TaskGrid
              tasks={tasks}
              loading={tasksLoading}
              error={tasksError}
              onUpdate={handleTaskUpdate}
              onDelete={handleTaskDelete}
              onRefresh={fetchTasks}
            />
          </div>
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create New Task"
      >
        <CreateTaskModal
          onTaskCreated={handleTaskCreated}
          creating={creating}
          error={tasksError}
          onResetError={resetError}
        />
      </Modal>
    </div>
  );
};

export default HomePage;
