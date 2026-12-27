import type { SampleInfo } from "@/lib/builds-types";
import { regionLabel } from "@/lib/regions";

export function SampleNote({ sample }: { sample: SampleInfo }) {
  return (
    <p className="text-xs text-[var(--muted)]">
      Muestra: <span className="tabular">{sample.matches}</span> partidas
      recientes de Solo/Duo de{" "}
      <span className="tabular">{sample.players}</span> jugadores Retador de{" "}
      {regionLabel(sample.region)}. Es una muestra pequeña y no representa a
      todos los rangos.
      {sample.partial &&
        " Riot limitó las peticiones, así que está incompleta: vuelve en un par de minutos."}
    </p>
  );
}
