import { Booking } from "@/components/booking";

// Página pronta, sem consulta ao banco: abre na hora mesmo que ele esteja
// parado. Os horários chegam enquanto a pessoa escolhe o serviço.
export default function Home() {
  return <Booking />;
}
