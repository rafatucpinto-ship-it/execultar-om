
import React, { useState } from 'react';
import { Task } from '../types';

interface TaskListProps {
  tasks: Task[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onReorder: (tasks: Task[]) => void;
}

const TaskList: React.FC<TaskListProps> = ({ tasks, onToggle, onDelete, onReorder }) => {
  const [draggedItemIndex, setDraggedItemIndex] = useState<number | null>(null);
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);

  if (tasks.length === 0) {
    return (
      <div className="bg-slate-50 border border-slate-200 p-12 text-center rounded-none">
        <i className="fas fa-layer-group text-slate-300 text-3xl mb-4"></i>
        <p className="text-slate-500 font-medium">Sua lista está vazia.</p>
      </div>
    );
  }

  const handleDragStart = (index: number) => {
    setDraggedItemIndex(index);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (index: number) => {
    if (draggedItemIndex === null) return;
    
    const updatedTasks = [...tasks];
    const draggedItem = updatedTasks[draggedItemIndex];
    
    updatedTasks.splice(draggedItemIndex, 1);
    updatedTasks.splice(index, 0, draggedItem);
    
    onReorder(updatedTasks);
    setDraggedItemIndex(null);
  };

  const toggleExpand = (id: string) => {
    setExpandedTaskId(expandedTaskId === id ? null : id);
  };

  const formatDate = (timestamp: number) => {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(timestamp));
  };

  return (
    <div className="border-t border-slate-100">
      {tasks.map((task, index) => {
        const isExpanded = expandedTaskId === task.id;
        
        return (
          <div 
            key={task.id} 
            draggable
            onDragStart={() => handleDragStart(index)}
            onDragOver={handleDragOver}
            onDrop={() => handleDrop(index)}
            className={`group flex flex-col border-b border-slate-100 transition-all ${task.completed ? 'bg-emerald-50/50 border-emerald-100' : 'hover:bg-slate-50'} ${draggedItemIndex === index ? 'opacity-30 bg-indigo-50 border-indigo-200' : 'opacity-100'}`}
          >
            {/* Main Row */}
            <div 
              className="flex items-center gap-2 py-3 px-2 cursor-pointer"
              onClick={() => toggleExpand(task.id)}
            >
              {/* Drag Handle */}
              <div 
                className="flex-shrink-0 text-slate-300 group-hover:text-slate-400 transition-colors w-4 flex justify-center cursor-grab active:cursor-grabbing"
                onClick={(e) => e.stopPropagation()}
              >
                <i className="fas fa-grip-vertical text-xs"></i>
              </div>

              {/* Checkbox */}
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onToggle(task.id);
                }}
                className={`flex-shrink-0 w-5 h-5 border flex items-center justify-center transition-all ${task.completed ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-300 bg-white hover:border-indigo-500'}`}
              >
                {task.completed && <i className="fas fa-check text-[10px]"></i>}
              </button>
              
              {/* Main Content */}
              <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4 ml-1">
                <h4 className={`text-sm font-medium truncate transition-all ${task.completed ? 'line-through text-emerald-700/60' : 'text-slate-800'}`}>
                  {task.description}
                </h4>
                
                <div className="flex items-center gap-4 flex-shrink-0">
                  <div className={`flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-tight min-w-[55px] justify-end ${task.completed ? 'text-emerald-600' : 'text-indigo-600'}`}>
                    <i className="far fa-clock"></i>
                    <span>
                      {task.hours}h{task.minutes > 0 ? `${task.minutes}m` : ''}
                    </span>
                  </div>
                  <i className={`fas fa-chevron-down text-[10px] text-slate-300 transition-transform duration-300 ${isExpanded ? 'rotate-180 text-indigo-500' : ''}`}></i>
                </div>
              </div>

              {/* Delete Action */}
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(task.id);
                }}
                className={`p-2 transition-colors ml-1 ${task.completed ? 'text-emerald-300 hover:text-rose-500' : 'text-slate-300 hover:text-rose-500'}`}
                title="Excluir"
              >
                <i className="fas fa-times"></i>
              </button>
            </div>

            {/* Expanded Details Section */}
            {isExpanded && (
              <div className="px-11 pb-4 animate-in fade-in slide-in-from-top-1 duration-200">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white/50 border border-slate-100 p-4 shadow-sm">
                  <div className="space-y-3">
                    <div>
                      <span className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Descrição Completa</span>
                      <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{task.description}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Localização</span>
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <i className="fas fa-map-marker-alt text-indigo-500"></i>
                          {task.location}
                        </div>
                      </div>
                      <div>
                        <span className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">n° OM</span>
                        <div className="flex items-center gap-2 text-sm text-slate-600 font-mono font-bold">
                          <i className="fas fa-hashtag text-indigo-500"></i>
                          {task.omNumber}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-3 border-t md:border-t-0 md:border-l border-slate-100 md:pl-4 pt-3 md:pt-0">
                    <div>
                      <span className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Categoria</span>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 uppercase">
                        {task.category}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Criado em</span>
                      <p className="text-xs text-slate-500">
                        <i className="far fa-calendar-alt mr-2"></i>
                        {formatDate(task.createdAt)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default TaskList;
