import React from 'react';
import { db, calcularProximoContato } from '../db';
import { CheckCircle, MessageSquare, Archive, PartyPopper, Phone } from 'lucide-react';
import { cn } from '../lib/utils';
import confetti from 'canvas-confetti';

export function LeadCard({ lead, template }) {
  const getHeatColor = (fase) => {
    if (fase === 1) return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
    if (fase <= 3) return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
    return 'bg-red-500/20 text-red-400 border-red-500/30';
  };

  const getHeatLabel = (fase) => {
    if (fase === 1) return 'Frio';
    if (fase <= 3) return 'Morno';
    return 'Quente';
  };

  const handleOpenWhatsApp = () => {
    let msg = template?.mensagem || '';
    msg = msg.replace(/{{nome}}/g, lead.nome).replace(/{{nicho}}/g, lead.nicho || '');
    const encoded = encodeURIComponent(msg);
    const phone = lead.whatsapp.replace(/\D/g, '');
    window.open(`https://wa.me/${phone}?text=${encoded}`, '_blank');
  };

  const handleConcluirFase = async () => {
    if (lead.fase_atual < 5) {
      const nextFase = lead.fase_atual + 1;
      const nextDate = calcularProximoContato(lead.fase_atual, new Date());
      await db.leads.update(lead.id, {
        fase_atual: nextFase,
        data_ultimo_contato: new Date().getTime(),
        data_proximo_contato: nextDate
      });
    } else {
      await db.leads.update(lead.id, { status: 'arquivado' });
    }
  };

  const handleFechado = async () => {
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 }
    });
    await db.leads.update(lead.id, { status: 'fechado' });
  };

  const handleArquivar = async () => {
    await db.leads.update(lead.id, { status: 'arquivado' });
  };

  return (
    <div className="bg-card/50 border border-border p-5 rounded-xl shadow-sm backdrop-blur-sm transition-all hover:border-border/80 group">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-100 flex items-center gap-2">
            {lead.nome}
            <span className={cn('text-xs px-2 py-0.5 rounded-full border', getHeatColor(lead.fase_atual))}>
              {getHeatLabel(lead.fase_atual)}
            </span>
          </h3>
          <p className="text-sm text-gray-400 flex items-center gap-1 mt-1">
            <Phone className="w-3 h-3" /> {lead.whatsapp} • {lead.nicho}
          </p>
        </div>
        <div className="text-right">
          <div className="text-xs text-gray-500 font-medium">Fase Atual</div>
          <div className="text-sm font-semibold text-gray-200">Fase {lead.fase_atual}</div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 mt-4">
        <button
          onClick={handleOpenWhatsApp}
          className="flex items-center justify-center gap-2 bg-green-600/10 hover:bg-green-600/20 text-green-500 text-sm font-medium py-2 rounded-lg transition-colors"
        >
          <MessageSquare className="w-4 h-4" />
          WhatsApp
        </button>
        
        <button
          onClick={handleConcluirFase}
          className="flex items-center justify-center gap-2 bg-blue-600/10 hover:bg-blue-600/20 text-blue-500 text-sm font-medium py-2 rounded-lg transition-colors"
        >
          <CheckCircle className="w-4 h-4" />
          {lead.fase_atual < 5 ? "Próxima Fase" : "Finalizar (Arq)"}
        </button>

        <button
          onClick={handleFechado}
          className="flex items-center justify-center gap-2 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-500 text-sm font-medium py-2 rounded-lg transition-colors"
        >
          <PartyPopper className="w-4 h-4" />
          Fechamos!
        </button>

        <button
          onClick={handleArquivar}
          className="flex items-center justify-center gap-2 bg-gray-600/10 hover:bg-gray-600/20 text-gray-400 text-sm font-medium py-2 rounded-lg transition-colors"
        >
          <Archive className="w-4 h-4" />
          Arquivar
        </button>
      </div>
    </div>
  );
}
