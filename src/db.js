import Dexie from 'dexie';

export const db = new Dexie('CRMDatabase');

db.version(1).stores({
  leads: '++id, nome, whatsapp, nicho, status, fase_atual, data_ultimo_contato, data_proximo_contato', 
  templates: '++id, fase, titulo, mensagem'
});

export const defaultTemplates = [
  { fase: 1, titulo: 'Prospecção Inicial', mensagem: 'Olá {{nome}}, admiro muito a estética do seu trabalho. Já considerou elevar seu posicionamento digital com um site focado em ressaltar a arte e a autoridade da sua marca?' },
  { fase: 2, titulo: 'Lembrete de Valor', mensagem: '{{nome}}, a percepção de valor dos seus serviços pode ser ampliada no ambiente digital. Um portfólio minimalista e estruturado reforça seu diferencial técnico. O que acha de conversarmos sobre isso?' },
  { fase: 3, titulo: 'Prova Técnica/Autoridade', mensagem: '{{nome}}, o digital é a sua vitrine principal. Um site desenvolvido com foco em design e usabilidade funciona como uma validação silenciosa da sua arte. Queria te mostrar como isso funciona na prática, faz sentido hoje?' },
  { fase: 4, titulo: 'Check-in de Prioridade', mensagem: '{{nome}}, entendo que manter a excelência técnica consome bastante tempo. Consolidar sua presença profissional com um site premium está no seu radar para os próximos meses?' },
  { fase: 5, titulo: 'Break-up / Despedida', mensagem: '{{nome}}, imagino que talvez não seja o momento ideal para esse passo. Vou encerrar as mensagens por aqui para respeitar seu espaço. Sigo acompanhando seu trabalho e fico à disposição quando decidir fortalecer seu posicionamento de marca.' }
];

export async function initDb() {
  try {
    const count = await db.templates.count();
    if (count === 0) {
      await db.templates.bulkAdd(defaultTemplates);
    }
  } catch (error) {
    console.error('Failed to initialize database:', error);
  }
}

// Call on load
initDb();

// Lógica de cálculo da próxima data de contato
export function calcularProximoContato(faseAtual, currentDate = new Date()) {
  const nextDate = new Date(currentDate);
  nextDate.setHours(0, 0, 0, 0); // Normalize to start of day
  
  if (faseAtual === 1) nextDate.setDate(nextDate.getDate() + 2); // Phase 1 -> Phase 2 (+2 days)
  else if (faseAtual === 2) nextDate.setDate(nextDate.getDate() + 4); // Phase 2 -> Phase 3 (+4 days)
  else if (faseAtual === 3) nextDate.setDate(nextDate.getDate() + 7); // Phase 3 -> Phase 4 (+7 days)
  else if (faseAtual === 4) nextDate.setDate(nextDate.getDate() + 10); // Phase 4 -> Phase 5 (+10 days)
  // Phase 5 won't have a next date
  return nextDate.getTime();
}
