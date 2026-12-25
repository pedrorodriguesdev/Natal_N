export const wonderland = {
  title: 'Nosso mundo Particular',
  greeting: 'Existe um lugar onde a magia do Natal nunca termina...',
  invitation: 'Preparei um pequeno mundo para você.',
  guide: 'Pip',
  finalMessage: 'Se você chegou até aqui, quero que saiba que preparei cada detalhe deste pequeno mundo pensando em você.\n\nFeliz Natal! Que nunca faltem motivos para sorrir, sonhar e acreditar na magia das pequenas coisas.',
  colors: ['#D8AD59', '#B84251', '#73B8CB', '#E9DBBE'],
  notes: [
    'Às vezes, as coisas mais bonitas estão nos pequenos detalhes.',
    'Que a alegria de hoje brilhe por muitos outros dias.',
    'O melhor presente é poder compartilhar momentos assim.',
  ],
} as const

export type Discovery = 'guide' | 'ana' | 'pedro' | 'gift' | 'workshop' | 'house' | 'station' | 'tree'
export const discoveries: { id: Discovery; label: string }[] = [
  { id: 'guide', label: 'Conhecer Pip' },
  { id: 'ana', label: 'Encontrar Ana Júlia' },
  { id: 'pedro', label: 'Encontrar Pedro' },
  { id: 'gift', label: 'Encontrar um presente' },
  { id: 'workshop', label: 'Visitar a oficina' },
  { id: 'house', label: 'Entrar na casa' },
  { id: 'station', label: 'Ouvir o trem' },
  { id: 'tree', label: 'Decorar a árvore' },
]

export const guideLines = [
  'Oi! Finalmente você chegou! Eu sou Pip, seu guia pela vila.',
  'Está gostando da nossa pequena vila? Há presentes e mensagens escondidos por aqui.',
  'Você já conheceu nossa árvore de Natal? Toque nela para deixar sua marca.',
  'Você descobriu tudo! Um presente especial está esperando na praça.',
]
