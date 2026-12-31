export const services = [
  {
    id: "corte-tradicional",
    name: "Corte tradicional",
    price: 45,
    durationMinutes: 30,
    description: "Máquina e tesoura",
  },
  {
    id: "barba",
    name: "Barba",
    price: 35,
    durationMinutes: 20,
    description: "Navalha e toalha quente",
  },
  {
    id: "corte-barba",
    name: "Corte e barba",
    price: 70,
    durationMinutes: 50,
    description: "Os dois no mesmo horário",
  },
  {
    id: "pigmentacao",
    name: "Pigmentação",
    price: 60,
    durationMinutes: 40,
    description: "Cobre falhas e fios brancos",
  },
  {
    id: "sobrancelha",
    name: "Sobrancelha",
    price: 20,
    durationMinutes: 10,
    description: "Desenho e limpeza",
  },
  {
    id: "corte-infantil",
    name: "Corte infantil",
    price: 35,
    durationMinutes: 25,
    description: "Até 12 anos",
  },
];

export function getService(id: string) {
  return services.find((service) => service.id === id);
}
