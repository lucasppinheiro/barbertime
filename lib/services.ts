export const serviceGroups = [
  {
    name: "Cabelo",
    services: [
      {
        id: "corte-tradicional",
        name: "Corte tradicional",
        price: 35,
        durationMinutes: 30,
        description: "Topo na tesoura e lados curtos",
      },
      {
        id: "degrade",
        name: "Degradê",
        price: 40,
        durationMinutes: 45,
        description: "Laterais com transição gradual",
      },
      {
        id: "corte-maquina",
        name: "Corte na máquina",
        price: 25,
        durationMinutes: 20,
        description: "Mesma altura em toda a cabeça",
      },
      {
        id: "corte-infantil",
        name: "Corte infantil",
        price: 30,
        durationMinutes: 30,
        description: "Para crianças de até 12 anos",
      },
    ],
  },
  {
    name: "Barba e rosto",
    services: [
      {
        id: "barba",
        name: "Barba",
        price: 30,
        durationMinutes: 30,
        description: "Modelagem com toalha quente",
      },
      {
        id: "acabamento",
        name: "Acabamento",
        price: 15,
        durationMinutes: 15,
        description: "Contorno da nuca e costeletas",
      },
      {
        id: "sobrancelha",
        name: "Sobrancelha",
        price: 15,
        durationMinutes: 15,
        description: "Alinhamento e remoção de fios",
      },
      {
        id: "limpeza-pele",
        name: "Limpeza de pele",
        price: 35,
        durationMinutes: 30,
        description: "Esfoliação e máscara facial",
      },
    ],
  },
  {
    name: "Combos",
    services: [
      {
        id: "corte-barba",
        name: "Corte e barba",
        price: 60,
        durationMinutes: 50,
        description: "Corte tradicional e barba",
      },
      {
        id: "combo-completo",
        name: "Combo completo",
        price: 70,
        durationMinutes: 60,
        description: "Corte, barba e sobrancelha",
      },
    ],
  },
  {
    name: "Tratamentos",
    services: [
      {
        id: "pigmentacao",
        name: "Pigmentação",
        price: 35,
        durationMinutes: 40,
        description: "Cobertura de fios grisalhos",
      },
      {
        id: "hidratacao",
        name: "Hidratação",
        price: 30,
        durationMinutes: 30,
        description: "Tratamento para fios secos",
      },
    ],
  },
];

const services = serviceGroups.flatMap((group) => group.services);

export function getService(id: string) {
  return services.find((service) => service.id === id);
}
