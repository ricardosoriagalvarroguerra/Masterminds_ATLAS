// data/index.ts — the DataSource seam. Today it fetches the snapshot exported
// from the local PostgreSQL (public/econ/*.json). A future DwDataSource can hit
// the warehouse live behind the same interface — the UI never changes.

import type { Indicator, SeriesMap } from "../types";

export interface DataSource {
  /** The indicator catalog (the pickable "variables"). */
  listIndicators(): Promise<Indicator[]>;
  /** id → time series. */
  getSeries(): Promise<SeriesMap>;
}

class EconDataSource implements DataSource {
  private cat?: Indicator[];
  private ser?: SeriesMap;

  async listIndicators(): Promise<Indicator[]> {
    if (!this.cat) {
      const r = await fetch(import.meta.env.BASE_URL + "econ/catalog.json");
      if (!r.ok) throw new Error("No se pudo cargar el catálogo de indicadores");
      this.cat = (await r.json()) as Indicator[];
    }
    return this.cat;
  }

  async getSeries(): Promise<SeriesMap> {
    if (!this.ser) {
      const r = await fetch(import.meta.env.BASE_URL + "econ/series.json");
      if (!r.ok) throw new Error("No se pudieron cargar las series");
      this.ser = (await r.json()) as SeriesMap;
    }
    return this.ser;
  }
}

export const dataSource: DataSource = new EconDataSource();
