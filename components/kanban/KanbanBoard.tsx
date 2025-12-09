'use client';

import { useEffect, useState } from 'react';
import { getPriorityColor } from '@/lib/utils/sentiment-emoji';

interface Task {
  id: string;
  title: string;
  description: string;
  type: string;
  priority: string;
  status: string;
  assigned_to: string | null;
  estimated_hours: number | null;
  team_member: any;
}

const columns = [
  { id: 'backlog', title: 'Backlog', color: 'bg-gray-100' },
  { id: 'todo', title: 'To Do', color: 'bg-blue-100' },
  { id: 'in_progress', title: 'In Progress', color: 'bg-yellow-100' },
  { id: 'review', title: 'Review', color: 'bg-purple-100' },
  { id: 'done', title: 'Done', color: 'bg-green-100' },
];

export default function KanbanBoard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await fetch('/api/tasks');
      const data = await response.json();

      if (data.success) {
        setTasks(data.tasks);
      }
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (taskId: string, newStatus: string) => {
    try {
      const response = await fetch('/api/tasks', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskId, status: newStatus }),
      });

      const data = await response.json();
      if (data.success) {
        fetchTasks();
      }
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const getTasksByStatus = (status: string) => {
    return tasks.filter((task) => task.status === status);
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">Loading...</div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold">Task Kanban Board</h2>
        <p className="text-gray-600">Drag and drop tasks to update their status</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {columns.map((column) => {
          const columnTasks = getTasksByStatus(column.id);

          return (
            <div key={column.id} className="flex flex-col">
              <div className={`${column.color} rounded-t-lg p-3`}>
                <h3 className="font-semibold text-sm">
                  {column.title}
                  <span className="ml-2 text-xs text-gray-600">
                    ({columnTasks.length})
                  </span>
                </h3>
              </div>

              <div className="bg-gray-50 rounded-b-lg p-2 min-h-[400px] space-y-2">
                {columnTasks.map((task) => (
                  <div
                    key={task.id}
                    className="bg-white rounded-lg p-3 shadow-sm border hover:shadow-md transition-shadow cursor-pointer"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-sm line-clamp-2">
                        {task.title}
                      </h4>
                      <span
                        className={`px-2 py-0.5 rounded text-xs ${getPriorityColor(
                          task.priority
                        )}`}
                      >
                        {task.priority}
                      </span>
                    </div>

                    <p className="text-xs text-gray-600 line-clamp-2 mb-2">
                      {task.description}
                    </p>

                    <div className="flex items-center justify-between text-xs">
                      <span className="px-2 py-0.5 bg-gray-100 rounded">
                        {task.type}
                      </span>
                      {task.estimated_hours && (
                        <span className="text-gray-500">
                          {task.estimated_hours}h
                        </span>
                      )}
                    </div>

                    {task.team_member && (
                      <div className="mt-2 text-xs text-gray-600">
                        👤 {task.team_member.name}
                      </div>
                    )}

                    {/* Status change buttons */}
                    <div className="mt-3 flex gap-1">
                      {column.id !== 'backlog' && (
                        <button
                          onClick={() =>
                            handleStatusChange(
                              task.id,
                              columns[columns.findIndex((c) => c.id === column.id) - 1]
                                ?.id || 'backlog'
                            )
                          }
                          className="text-xs px-2 py-1 bg-gray-200 hover:bg-gray-300 rounded"
                        >
                          ←
                        </button>
                      )}
                      {column.id !== 'done' && (
                        <button
                          onClick={() =>
                            handleStatusChange(
                              task.id,
                              columns[columns.findIndex((c) => c.id === column.id) + 1]
                                ?.id || 'done'
                            )
                          }
                          className="text-xs px-2 py-1 bg-blue-500 text-white hover:bg-blue-600 rounded"
                        >
                          →
                        </button>
                      )}
                    </div>
                  </div>
                ))}

                {columnTasks.length === 0 && (
                  <div className="text-center text-gray-400 text-sm py-8">
                    No tasks
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
