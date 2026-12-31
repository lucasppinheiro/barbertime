import { Booking } from "@/components/booking";

// Página pronta, sem consulta ao banco: abre na hora mesmo que ele esteja
// parado. Os horários chegam enquanto a pessoa escolhe o serviço.
export default function Home() {
  return (
    <>
      <div className="pt-4 pb-8 sm:pt-8">
        <h1 className="text-4xl font-extrabold sm:text-5xl">
          Agende seu corte
        </h1>
        <p className="mt-3 text-suave">
          Segunda a sexta, das 9h às 20h. Sábado, das 9h às 18h.
        </p>
      </div>
      <Booking />
    </>
  );
}
