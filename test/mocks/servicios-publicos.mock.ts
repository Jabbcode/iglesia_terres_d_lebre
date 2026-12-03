import { vi } from "vitest"

export const eventosMock = {
  eventoService: { getProximosPublic: vi.fn().mockResolvedValue([]) },
}

export const configMock = {
  configService: { getPublicCached: vi.fn().mockResolvedValue({}) },
}

export const galeriaMock = {
  imagenService: { getPublicCached: vi.fn().mockResolvedValue([]) },
}
