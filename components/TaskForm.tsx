
import React, { useState, useEffect } from 'react';
import { Task } from '../types';

interface TaskFormProps {
  onAdd: (task: Task) => void;
}

const TaskForm: React.FC<TaskFormProps> = ({ onAdd }) => {
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [omNumber, setOmNumber] = useState('');
  const [hours, setHours] = useState<number>(0);
  const [minutes, setMinutes] = useState<number>(0);
  const [previewTime, setPreviewTime] = useState({ h: 0, m: 0 });

  // Calcula a prévia do tempo normalizado em tempo real
  useEffect(() => {
    const totalMins = (Number(hours) * 60) + Number(minutes);
    setPreviewTime({
      h: Math.floor(totalMins / 60),
      m: totalMins % 60
    });
  }, [hours, minutes]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    // Normalização automática ao salvar
    const totalMins = (Number(hours) * 60) + Number(minutes);
    const finalHours = Math.floor(totalMins / 60);
    const finalMinutes = totalMins % 60;

    const newTask: Task = {
      id: crypto.randomUUID(),
      description,
      location: location || 'Não definido',
      omNumber: omNumber || 'N/A',
      hours: finalHours,
      minutes: finalMinutes,
      completed: false,
      createdAt: Date.now(),
      category: 'Outros'
    };

    onAdd(newTask);
    setDescription('');
    setLocation('');
    setOmNumber('');
    setHours(0);
    setMinutes(0);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* 1. Nº OM */}
      <div>
        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">n° OM</label>
        <input
          type="text"
          value={omNumber}
          onChange={(e) => setOmNumber(e.target.value)}
          placeholder="Ex: 123456"
          className="w-full px-4 py-3 rounded-none border border-slate-300 focus:border-indigo-600 outline-none text-sm bg-white font-mono font-bold"
        />
      </div>

      {/* 2. Descrição */}
      <div>
        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Descrição</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="O que será feito detalhadamente?"
          className="w-full px-4 py-3 rounded-none border border-slate-300 focus:border-indigo-600 outline-none transition-all resize-none text-sm bg-white"
          rows={3}
          required
        />
      </div>

      {/* 3. Local (Bastante Grande) */}
      <div>
        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Local / Endereço</label>
        <textarea
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Onde a tarefa será executada?"
          className="w-full px-4 py-4 rounded-none border border-slate-300 focus:border-indigo-600 outline-none transition-all resize-none text-base bg-white font-medium italic"
          rows={4}
        />
      </div>

      {/* 4. Tempo (Horas e Minutos) */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Horas</label>
          <input
            type="number"
            min="0"
            value={hours}
            onChange={(e) => setHours(parseInt(e.target.value) || 0)}
            className="w-full px-4 py-3 rounded-none border border-slate-300 focus:border-indigo-600 outline-none text-sm bg-white"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Minutos</label>
          <input
            type="number"
            min="0"
            value={minutes}
            onChange={(e) => setMinutes(parseInt(e.target.value) || 0)}
            className="w-full px-4 py-3 rounded-none border border-slate-300 focus:border-indigo-600 outline-none text-sm bg-white"
          />
        </div>
      </div>

      {/* Preview Section */}
      <div className="bg-slate-50 p-3 border-l-4 border-indigo-500">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight mb-1">Duração Total Prevista:</p>
        <p className="text-sm font-black text-indigo-700">
          {previewTime.h}h {previewTime.m}m 
          <span className="text-xs font-normal text-slate-400 ml-2">
            ({(Number(hours) * 60) + Number(minutes)} min totais)
          </span>
        </p>
      </div>

      <button
        type="submit"
        className="w-full bg-indigo-600 text-white py-4 rounded-none text-sm font-bold uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-md active:scale-95"
      >
        Salvar Tarefa
      </button>
    </form>
  );
};

export default TaskForm;
