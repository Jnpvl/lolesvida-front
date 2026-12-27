import type { Metadata } from "next";
import { MetaView } from "@/components/meta/MetaView";

export const metadata: Metadata = {
  title: "Meta en Retador",
  description:
    "Winrate, selección y baneos de campeones en partidas recientes de jugadores Retador, con el tamaño de la muestra.",
};

export default function MetaPage() {
  return <MetaView />;
}
