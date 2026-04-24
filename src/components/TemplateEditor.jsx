import React, { useState } from 'react';
import { db } from '../db';
import { useLiveQuery } from 'dexie-react-hooks';
import { Save, Info } from 'lucide-react';

export function TemplateEditor() {
  const templates = useLiveQuery(() => db.templates.orderBy('fase').toArray(), []);
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState("");

  if (!templates) return <div className="p-4 text-gray-400">Carregando templates...</div>;

  const handleEdit = (t) => {
    setEditingId(t.id);
    setEditingText(t.mensagem);
  };

  const handleSave = async (id) => {
    await db.templates.update(id, { mensagem: editingText });
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4 text-sm text-blue-400 flex items-start gap-3">
        <Info className="w-5 h-5 flex-shrink-0 mt-0.5" />
        <p>Use <strong>{"{{nome}}"}</strong> e <strong>{"{{nicho}}"}</strong> para personalizar as mensagens. O tom ideal é focado em posicionamento profissional, autoridade e design, sem falsas promessas.</p>
      </div>

      <div className="grid gap-4">
        {templates.map(t => (
          <div key={t.id} className="bg-card/40 border border-border p-5 rounded-xl">
            <h4 className="text-md font-semibold text-gray-200 mb-2">Fase {t.fase}: {t.titulo}</h4>
            
            {editingId === t.id ? (
              <div className="mt-3">
                <textarea 
                  className="w-full bg-background border border-border rounded-lg p-3 text-sm text-gray-300 min-h-[100px] focus:outline-none focus:border-blue-500/50"
                  value={editingText}
                  onChange={(e) => setEditingText(e.target.value)}
                />
                <div className="flex justify-end gap-2 mt-3">
                  <button 
                    onClick={() => setEditingId(null)}
                    className="px-4 py-2 text-sm text-gray-400 hover:text-gray-200 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button 
                    onClick={() => handleSave(t.id)}
                    className="flex items-center gap-2 px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                  >
                    <Save className="w-4 h-4" />
                    Salvar
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-3">
                <p className="text-sm text-gray-400 bg-background/50 p-4 rounded-lg border border-border/50">
                  {t.mensagem}
                </p>
                <div className="flex justify-end mt-3">
                  <button 
                    onClick={() => handleEdit(t)}
                    className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    Editar Mensagem
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
