
import React, { useState, useEffect } from 'react';
import { Task } from './types';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';
import Auth from './components/Auth';
import { db, auth } from './services/firebase';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { collection, onSnapshot, addDoc, deleteDoc, doc, updateDoc, writeBatch, query, orderBy } from "firebase/firestore";

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isClearConfirmOpen, setIsClearConfirmOpen] = useState(false);

  // Monitora estado de autenticação
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  // Efeito para carregar tarefas do usuário autenticado no Firestore
  useEffect(() => {
    if (user && db) {
      const q = query(
        collection(db, "users", user.uid, "tasks"),
        orderBy("createdAt", "desc")
      );
      
      const unsub = onSnapshot(q, (snapshot) => {
        const cloudTasks = snapshot.docs.map(doc => ({
          ...doc.data(),
          id: doc.id
        })) as Task[];
        setTasks(cloudTasks);
      }, (err) => {
        console.error("Erro ao escutar mudanças no Firestore:", err);
      });
      return () => unsub();
    } else if (!user) {
      setTasks([]);
    }
  }, [user]);

  const handleLogout = () => {
    signOut(auth);
  };

  const addTask = async (task: Task) => {
    if (user && db) {
      try {
        const { id, ...taskData } = task;
        await addDoc(collection(db, "users", user.uid, "tasks"), taskData);
        setIsModalOpen(false);
      } catch (error) {
        console.error("Erro ao adicionar tarefa:", error);
      }
    }
  };

  const toggleTask = async (id: string) => {
    if (user && db) {
      const task = tasks.find(t => t.id === id);
      if (!task) return;
      const taskRef = doc(db, "users", user.uid, "tasks", id);
      try {
        await updateDoc(taskRef, { completed: !task.completed });
      } catch (error) {
        console.error("Erro ao atualizar tarefa:", error);
      }
    }
  };

  const deleteTask = async (id: string) => {
    if (user && db) {
      try {
        await deleteDoc(doc(db, "users", user.uid, "tasks", id));
      } catch (error) {
        console.error("Erro ao deletar tarefa:", error);
      }
    }
  };

  const clearAllTasks = async () => {
    if (tasks.length === 0 || !user || !db) return;
    
    try {
      const batch = writeBatch(db);
      tasks.forEach(t => {
        const taskRef = doc(db, "users", user.uid, "tasks", t.id);
        batch.delete(taskRef);
      });
      await batch.commit();
      setIsClearConfirmOpen(false);
    } catch (error) {
      console.error("Erro ao limpar todas as tarefas:", error);
      alert("Erro ao tentar limpar as tarefas. Verifique sua conexão.");
    }
  };

  const reorderTasks = (newTasks: Task[]) => {
    setTasks(newTasks);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <i className="fas fa-circle-notch animate-spin text-indigo-600 text-3xl mb-4"></i>
          <p className="text-slate-500 text-sm">Carregando dados...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  const completedCount = tasks.filter(t => t.completed).length;
  const totalMinutesSum = tasks.reduce((acc, t) => acc + (Number(t.hours) * 60) + Number(t.minutes), 0);
  const displayTotalHours = Math.floor(totalMinutesSum / 60);
  const displayTotalMinutes = totalMinutesSum % 60;

  return (
    <div className="min-h-screen bg-white py-8 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-4xl mx-auto">
        {/* Header Section */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 pb-8 border-b border-slate-100">
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-3">
              <i className="fas fa-check-square text-indigo-600"></i>
              EXECULTAR OM
            </h1>
            <div className="flex items-center gap-3">
               <p className="text-slate-500 text-sm">Olá, <span className="font-bold text-slate-800">{user.displayName || user.email}</span></p>
               <button 
                onClick={handleLogout}
                className="text-[10px] uppercase font-bold text-rose-500 hover:text-rose-700 tracking-widest flex items-center gap-1"
               >
                 <i className="fas fa-sign-out-alt"></i> Sair
               </button>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            {tasks.length > 0 && (
              <button
                onClick={() => setIsClearConfirmOpen(true)}
                className="inline-flex items-center gap-2 border border-rose-200 text-rose-600 px-4 py-3 rounded-none font-bold hover:bg-rose-50 transition-all text-xs uppercase tracking-widest active:scale-95"
              >
                <i className="fas fa-trash-alt"></i>
                Limpar Tudo
              </button>
            )}
            
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-none font-bold hover:bg-indigo-700 transition-all shadow-sm active:scale-95 uppercase text-xs tracking-widest"
            >
              <i className="fas fa-plus"></i>
              NOVA TAREFA
            </button>
          </div>
        </header>

        {/* Summary Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-slate-200 border border-slate-200 mb-8">
          <div className="bg-white p-6 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Atividades Executadas</span>
            <span className="text-3xl font-black text-indigo-600">{completedCount}</span>
          </div>
          <div className="bg-white p-6 flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Tempo Total</span>
              <span className="text-[10px] text-slate-400 font-medium">({totalMinutesSum} min totais)</span>
            </div>
            <span className="text-3xl font-black text-slate-800">
              {displayTotalHours}h {displayTotalMinutes > 0 ? `${displayTotalMinutes}m` : ''}
            </span>
          </div>
        </div>

        {/* Task List */}
        <main>
          <TaskList 
            tasks={tasks} 
            onToggle={toggleTask} 
            onDelete={deleteTask} 
            onReorder={reorderTasks} 
          />
        </main>
      </div>

      {/* Modal Confirmar Limpeza */}
      {isClearConfirmOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setIsClearConfirmOpen(false)}
          ></div>
          <div className="relative bg-white w-full max-w-sm rounded-none shadow-2xl p-8 border-t-4 border-rose-600">
            <div className="text-center">
              <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-exclamation-triangle text-2xl"></i>
              </div>
              <h2 className="text-lg font-bold text-slate-900 uppercase tracking-tight mb-2">Apagar Todas as Atividades?</h2>
              <p className="text-slate-500 text-sm mb-8">
                Esta ação é permanente e não poderá ser desfeita. Todas as suas tarefas atuais serão removidas.
              </p>
              <div className="flex flex-col gap-3">
                <button
                  onClick={clearAllTasks}
                  className="w-full bg-rose-600 text-white py-4 rounded-none text-xs font-bold uppercase tracking-widest hover:bg-rose-700 transition-all shadow-md active:scale-95"
                >
                  Sim, Limpar Tudo
                </button>
                <button
                  onClick={() => setIsClearConfirmOpen(false)}
                  className="w-full bg-slate-100 text-slate-600 py-4 rounded-none text-xs font-bold uppercase tracking-widest hover:bg-slate-200 transition-all active:scale-95"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal for adding tasks */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => setIsModalOpen(false)}
          ></div>
          <div className="relative bg-white w-full max-w-md rounded-none shadow-2xl p-8 border border-slate-200">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-bold text-slate-900 uppercase tracking-tight">Nova Atividade</h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-900 transition-colors"
              >
                <i className="fas fa-times text-lg"></i>
              </button>
            </div>
            <TaskForm onAdd={addTask} />
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
