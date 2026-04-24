import React, { useState } from 'react';
import { db } from './db';
import { useLiveQuery } from 'dexie-react-hooks';
import { LayoutDashboard, Users, MessageSquareText, Plus, X } from 'lucide-react';
import { LeadCard } from './components/LeadCard';
import { TemplateEditor } from './components/TemplateEditor';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showModal, setShowModal] = useState(false);
  
  // Fetch from Dexie
  const allLeads = useLiveQuery(() => db.leads.toArray(), []) || [];
  const templates = useLiveQuery(() => db.templates.toArray(), []) || [];
  
  const activeLeads = allLeads.filter(l => l.status === 'ativo');
  
  // Ações para Hoje: data_proximo_contato <= hoje and active
  const today = new Date().getTime();
  const leadsHoje = activeLeads.filter(l => l.data_proximo_contato <= today);

  // Modal Form State
  const [nome, setNome] = useState('');
  const [whats, setWhats] = useState('');
  const [nicho, setNicho] = useState('');

  const handleAddLead = async (e) => {
    e.preventDefault();
    await db.leads.add({
      nome,
      whatsapp: whats,
      nicho,
      status: 'ativo',
      fase_atual: 1,
      data_ultimo_contato: null,
      data_proximo_contato: new Date().getTime() // Right now
    });
    setShowModal(false);
    setNome('');
    setWhats('');
    setNicho('');
  };

  const getTemplateForFase = (fase) => {
    return templates.find(t => t.fase === fase);
  };

  return (
    <div className="flex h-screen w-full bg-background text-foreground overflow-hidden font-sans">
      
      {/* Sidebar */}
      <div className="w-64 border-r border-border bg-card/30 p-4 flex flex-col gap-2">
        <div className="text-xl font-bold bg-gradient-to-r from-blue-400 to-indigo-500 bg-clip-text text-transparent mb-6 px-3">
          Follow-Up CRM
        </div>
        
        <button 
          onClick={() => setActiveTab('dashboard')}
          className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${activeTab === 'dashboard' ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:bg-card hover:text-foreground'}`}
        >
          <LayoutDashboard className="w-5 h-5" /> Dashboard
        </button>

        <button 
          onClick={() => setActiveTab('leads')}
          className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${activeTab === 'leads' ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:bg-card hover:text-foreground'}`}
        >
          <Users className="w-5 h-5" /> Todos os Leads
        </button>

        <button 
          onClick={() => setActiveTab('templates')}
          className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${activeTab === 'templates' ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:bg-card hover:text-foreground'}`}
        >
          <MessageSquareText className="w-5 h-5" /> Templates
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto bg-background p-8 relative">
        <div className="max-w-5xl mx-auto">
          
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-2xl font-bold text-gray-100 capitalize">
              {activeTab === 'dashboard' && 'Ações para Hoje'}
              {activeTab === 'leads' && 'Todos os Leads'}
              {activeTab === 'templates' && 'Gerenciador de Templates'}
            </h1>
            
            <button 
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              <Plus className="w-4 h-4" /> Novo Lead
            </button>
          </div>

          {/* DASHBOARD TAB - AÇÕES PARA HOJE */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {leadsHoje.length === 0 ? (
                <div className="text-center py-20 text-gray-500 border border-dashed border-border rounded-xl">
                  Parabéns! Nenhuma ação pendente para hoje. 🎉
                </div>
              ) : (
                <div className="grid gap-4">
                  {leadsHoje.map(lead => (
                    <LeadCard 
                      key={lead.id} 
                      lead={lead} 
                      template={getTemplateForFase(lead.fase_atual)} 
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TODOS OS LEADS TAB */}
          {activeTab === 'leads' && (
            <div className="space-y-6">
              {allLeads.length === 0 ? (
                <div className="text-center py-20 text-gray-500 border border-dashed border-border rounded-xl">
                  Nenhum lead cadastrado ainda.
                </div>
              ) : (
                <div className="grid gap-4">
                  {allLeads.map(lead => (
                    <LeadCard 
                      key={lead.id} 
                      lead={lead} 
                      template={getTemplateForFase(lead.fase_atual)} 
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* GERENCIADOR DE TEMPLATES TAB */}
          {activeTab === 'templates' && (
            <TemplateEditor />
          )}

        </div>
      </div>

      {/* MODAL NOVO LEAD */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-card w-full max-w-md rounded-2xl border border-border shadow-xl p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold text-gray-100">Novo Lead</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddLead} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Nome Completo</label>
                <input 
                  required
                  value={nome}
                  onChange={(e)=>setNome(e.target.value)}
                  className="w-full bg-background border border-border rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:border-blue-500 transition-colors" 
                  placeholder="Ex: João Silva"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">WhatsApp</label>
                <input 
                  required
                  value={whats}
                  onChange={(e)=>setWhats(e.target.value)}
                  className="w-full bg-background border border-border rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:border-blue-500 transition-colors" 
                  placeholder="Ex: 11999999999"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Nicho / Área de Atuação</label>
                <input 
                  required
                  value={nicho}
                  onChange={(e)=>setNicho(e.target.value)}
                  className="w-full bg-background border border-border rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:border-blue-500 transition-colors" 
                  placeholder="Ex: Arquitetura, Estética..."
                />
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-gray-400 hover:text-white transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                >
                  Salvar Lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      
    </div>
  );
}
