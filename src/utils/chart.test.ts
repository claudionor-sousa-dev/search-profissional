import { describe, expect, it } from 'vitest'
import { getNiceTicks } from './chart'

describe('getNiceTicks', () => {
  it('usa divisões redondas que cobrem o maior valor', () => {
    expect(getNiceTicks(8)).toEqual([0, 2, 4, 6, 8])
    expect(getNiceTicks(37)).toEqual([0, 10, 20, 30, 40])
    expect(getNiceTicks(430)).toEqual([0, 200, 400, 600])
  })

  it('não cria divisões fracionárias para contagens pequenas', () => {
    expect(getNiceTicks(2)).toEqual([0, 1, 2])
    expect(getNiceTicks(0)).toEqual([0, 1])
  })
})
