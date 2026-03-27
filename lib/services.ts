export type AppointmentService = {
  id: string;
  name: string;
  priceLabel: string;
  durationMinutes: number;
  description: string;
};

export const services: AppointmentService[] = [
  {
    id: "corte-tradicional",
    name: "Corte Tradicional",
    priceLabel: "R$ 45",
    durationMinutes: 30,
    description: "Corte clássico com máquina e tesoura, finalizado com pomada.",
  },
  {
    id: "barba",
    name: "Barba",
    priceLabel: "R$ 35",
    durationMinutes: 20,
    description: "Aparar e modelar com navalha, toalha quente e balm.",
  },
  {
    id: "corte-barba",
    name: "Corte + Barba",
    priceLabel: "R$ 70",
    durationMinutes: 50,
    description: "Combo completo de corte e barba com acabamento premium.",
  },
  {
    id: "pigmentacao",
    name: "Pigmentação",
    priceLabel: "R$ 60",
    durationMinutes: 40,
    description: "Disfarce de falhas e fios brancos para um visual mais uniforme.",
  },
  {
    id: "sobrancelha",
    name: "Sobrancelha",
    priceLabel: "R$ 20",
    durationMinutes: 10,
    description: "Design e limpeza para um acabamento preciso.",
  },
  {
    id: "corte-infantil",
    name: "Corte Infantil",
    priceLabel: "R$ 35",
    durationMinutes: 25,
    description: "Corte para crianças de até 12 anos em atendimento rápido.",
  },
];

export function getServiceById(serviceId: string | null | undefined) {
  return services.find((service) => service.id === serviceId);
}

export function getServiceByStoredValue(serviceValue: string | null | undefined) {
  if (!serviceValue) {
    return undefined;
  }

  return (
    getServiceById(serviceValue) ??
    services.find((service) => service.name === serviceValue)
  );
}
